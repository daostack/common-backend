import {
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS, COMMON_STATE } from "../shared/enums";
import { Common, FeedObjectTypes } from "../shared/interfaces";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import { CommonFeedObjectUserUniqueSubcollection } from "../commons/db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import {
  executeIncrementMemberStreamsCountsTransaction,
  getMembershipsWithProjectFeedObject,
} from "../commons/business/incrementMemberStreamCounts";
import { DbOperationType } from "../util";
import { isFeedObjectVisibleToMember } from "../commons/business/isFeedObjectVisibleToMember";

const migration = async () => {
  const commonDocs = (
    await db
      .collection(COLLECTIONS.Commons)
      .where("state", "==", COMMON_STATE.ACTIVE)
      .get()
  ).docs as QueryDocumentSnapshot<Common>[];
  const rootCommonDocs = commonDocs.filter((doc) => !doc.data().directParent);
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
      const dbConfig = {
        transaction,
        type: DbOperationType.Transaction,
      } as const;
      const [membersMemberships, feedObjects, feedObjectsUserUnique] =
        await Promise.all([
          CommonMembersSubcollectionDb.getMany(
            {
              commonId,
            },
            true,
            dbConfig
          ).then((members) => {
            return Promise.all(
              members.map(async (member) => {
                const memberships = await getMembershipsWithProjectFeedObject(
                  {
                    member,
                    commonId,
                  },
                  {
                    type: DbOperationType.Transaction,
                    transaction,
                  }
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
              if (
                !feedObject.data.discussionId &&
                feedObject.data.type !== FeedObjectTypes.Discussion
              ) {
                return [];
              }

              if (!isFeedObjectVisibleToMember(feedObject, member)) {
                return [];
              }

              const feedObjectUserUniqueDoc = feedObjectsUserUnique.docs.find(
                (feedObjectUserUnique) => {
                  return (
                    feedObjectUserUnique.data().feedObjectId ===
                      feedObject.id &&
                    feedObjectUserUnique.data().userId === member.userId
                  );
                }
              );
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
              const feedObjectUserUnique = feedObjectUserUniqueDoc?.data();
              const unreadCount = feedObjectUserUnique?.count ?? 0;
              const streamUnreadIncrement = unreadCount > 0 ? 1 : 0;
              const streamUnseenIncrement = feedObjectUserUnique?.seen ? 0 : 1;
              return {
                streamUnreadIncrement:
                  acc.streamUnreadIncrement + streamUnreadIncrement,
                streamUnseenIncrement:
                  acc.streamUnseenIncrement + streamUnseenIncrement,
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
              streamUnreadIncrement: 0,
              streamUnseenIncrement: 0,
            }
          );

          const totalUnreadCountIncrement = Object.values(
            incrementArgs.messageUnreadCountIncrementForStreams
          ).reduce((acc, curr) => acc + curr, 0);

          if (
            totalUnreadCountIncrement <= 0 &&
            incrementArgs.streamUnreadIncrement <= 0 &&
            incrementArgs.streamUnseenIncrement <= 0
          ) {
            return;
          }

          console.log(
            `Updating common member counters for common ${commonId} member ${member.id}`
          );
          executeIncrementMemberStreamsCountsTransaction(
            {
              memberships,
              commonId: common.id,
              ...incrementArgs,
            },
            dbConfig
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
