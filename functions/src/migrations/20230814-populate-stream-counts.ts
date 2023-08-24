import {
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS, COMMON_STATE } from "../shared/enums";
import { Common } from "../shared/interfaces";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import { CommonFeedObjectUserUniqueSubcollection } from "../commons/db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import {
  executeIncrementMemberStreamsCountsTransaction,
  getMembershipsWithProjectFeedObject,
} from "../commons/business/incrementMemberStreamCounts";

const migration = async () => {
  const commonDocs = (
    await db
      .collection(COLLECTIONS.Commons)
      .where("state", "==", COMMON_STATE.ACTIVE)
      .get()
  ).docs as QueryDocumentSnapshot<Common>[];
  // const commonDocById = new Map(commonDocs.map((doc) => [doc.id, doc]));
  const rootCommonDocs = commonDocs.filter(
    (doc) => doc.id === "00737ebd-5af7-498d-9b2b-d4fb7801f823"
  );
  const childrenByCommonId = new Map(
    commonDocs.map((doc) => [
      doc.id,
      commonDocs.filter(
        (childDoc) => childDoc.data().directParent?.commonId === doc.id
      ),
    ])
  );

  async function postOrderPopulateStreamCounts(
    commonDoc: DocumentSnapshot<Common>
  ) {
    const children = childrenByCommonId.get(commonDoc.id) || [];
    for (const child of children) {
      await postOrderPopulateStreamCounts(child);
    }
    const common = commonDoc.data();
    if (!common) {
      return;
    }
    const commonId = common.id;
    await db.runTransaction(async (transaction) => {
      const [membersMemberships, feedObjects, feedObjectsUserUnique] =
        await Promise.all([
          CommonMembersSubcollectionDb.transactional
            .getMany({
              commonId,
              transaction,
            })
            .then((members) => {
              return Promise.all(
                members.map(async (member) => {
                  const memberships = await getMembershipsWithProjectFeedObject(
                    {
                      member,
                      commonId,
                    },
                    transaction
                  );

                  return {
                    member,
                    memberships,
                  };
                })
              );
            }),
          transaction.get(
            CommonFeedSubcollection(common.id).where("isDeleted", "==", false)
          ),
          transaction.get(CommonFeedObjectUserUniqueSubcollection(common.id)),
        ]);
      await Promise.all(
        membersMemberships.map(async ({ member, memberships }) => {
          const streams = await Promise.all(
            feedObjects.docs.flatMap((feedObjectDoc) => {
              const feedObject = feedObjectDoc.data();
              const feedObjectUserUniqueDoc = feedObjectsUserUnique.docs.find(
                (feedObjectUserUnique) => {
                  return (
                    feedObjectUserUnique.data().feedObjectId ===
                      feedObject.id &&
                    feedObjectUserUnique.data().userId === member.userId
                  );
                }
              );
              if (!feedObjectUserUniqueDoc) {
                return [];
              }
              return [
                {
                  feedObjectDoc,
                  feedObjectUserUniqueDoc,
                },
              ];
            })
          );

          const incrementArgs = streams.reduce(
            (acc, { feedObjectDoc, feedObjectUserUniqueDoc }) => {
              const unreadCount = feedObjectUserUniqueDoc.data().count;
              const streamIncrement = unreadCount > 0 ? 1 : 0;
              return {
                streamIncrement: acc.streamIncrement + streamIncrement,
                messageUnreadCountIncrementForStreams: {
                  ...acc.messageUnreadCountIncrementForStreams,
                  [feedObjectDoc.id]: unreadCount,
                },
              };
            },
            {
              messageUnreadCountIncrementForStreams: {} as Record<
                string,
                number
              >,
              streamIncrement: 0,
            }
          );

          // const totalUnreadCountIncrement = Object.values(
          //   incrementArgs.messageUnreadCountIncrementForStreams
          // ).reduce((acc, curr) => acc + curr, 0);

          // if (
          //   totalUnreadCountIncrement <= 0 ||
          //   incrementArgs.streamIncrement <= 0
          // ) {
          //   return;
          // }

          console.log({
            memberships,
            commonId: common.id,
            ...incrementArgs,
          });
          await executeIncrementMemberStreamsCountsTransaction(
            {
              memberships,
              commonId: common.id,
              ...incrementArgs,
            },
            transaction
          );
        })
      );
    });
  }

  for (const rootCommonDoc of rootCommonDocs) {
    await postOrderPopulateStreamCounts(rootCommonDoc);
  }
};

(async () => await migration())();
