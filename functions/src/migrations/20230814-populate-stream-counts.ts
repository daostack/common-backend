import {
  CollectionReference,
  DocumentSnapshot,
  Query,
  QueryDocumentSnapshot,
  Timestamp,
} from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS, COMMON_STATE } from "../shared/enums";
import {
  Common,
  CommonFeedObjectUserUnique,
  FeedObjectTypes,
} from "../shared/interfaces";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import { CommonFeedObjectUserUniqueSubcollection } from "../commons/db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import {
  executeIncrementMemberStreamsCountsTransaction,
  getMembershipsWithProjectFeedObject,
} from "../commons/business/incrementMemberStreamCounts";
import { DbOperationType, isDefined } from "../util";
import { isFeedObjectVisibleToMember } from "../commons/business/isFeedObjectVisibleToMember";
import { discussionMessageCollection } from "../discussion/db/discussionMessage";

const migration = async () => {
  const userId = undefined;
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
      let feedObjectUserUniqueQuery:
        | CollectionReference<CommonFeedObjectUserUnique>
        | Query<CommonFeedObjectUserUnique> =
        CommonFeedObjectUserUniqueSubcollection(common.id);
      if (feedObjectUserUniqueQuery) {
        feedObjectUserUniqueQuery = feedObjectUserUniqueQuery.where(
          "userId",
          "==",
          userId
        );
      }
      const [membersMemberships, feedObjects, feedObjectsUserUnique] =
        await Promise.all([
          CommonMembersSubcollectionDb.getMany(
            {
              commonId,
              userId,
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
          transaction.get(feedObjectUserUniqueQuery),
        ]);
      await Promise.all(
        membersMemberships.map(async ({ member, memberships }) => {
          const streams = await Promise.all(
            feedObjects.docs.map(async (feedObjectDoc) => {
              const feedObject = feedObjectDoc.data();
              let discussionId: string;
              if (feedObject.data.type === FeedObjectTypes.Discussion) {
                discussionId = feedObject.data.id;
              } else if (feedObject.data.discussionId) {
                discussionId = feedObject.data.discussionId;
              } else {
                return;
              }

              // if (
              //   feedObject.createdAt.toMillis() < member.joinedAt.toMillis()
              // ) {
              //   return;
              // }

              if (!isFeedObjectVisibleToMember(feedObject, member)) {
                return;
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

              let messagesCountSinceJoin: number | undefined;
              const feedObjectUserUniqueDocData =
                feedObjectUserUniqueDoc?.data();
              if (
                !feedObjectUserUniqueDocData ||
                !feedObjectUserUniqueDocData.seenOnce
              ) {
                let createdAt: Timestamp;
                if (
                  feedObject.createdAt.toMillis() > member.joinedAt.toMillis()
                ) {
                  createdAt = feedObject.createdAt;
                } else {
                  createdAt = member.joinedAt;
                }
                messagesCountSinceJoin = await discussionMessageCollection
                  .where("createdAt", ">=", createdAt)
                  .where("discussionId", "==", discussionId)
                  .orderBy("createdAt", "desc")
                  .count()
                  .get()
                  .then((snapshot) => {
                    return snapshot.data().count;
                  });
              }
              return {
                feedObjectDoc,
                feedObjectUserUniqueDoc,
                messagesCountSinceJoin,
              };
            })
          ).then((streams) => streams.filter(isDefined));

          const incrementArgs = streams.reduce(
            (
              acc,
              { feedObjectDoc, feedObjectUserUniqueDoc, messagesCountSinceJoin }
            ) => {
              const feedObjectUserUnique = feedObjectUserUniqueDoc?.data();
              const unreadCount = feedObjectUserUnique?.seenOnce
                ? feedObjectUserUnique.count
                : messagesCountSinceJoin;
              const streamUnreadIncrement =
                unreadCount !== undefined && unreadCount > 0 ? 1 : 0;
              const streamUnseenIncrement =
                feedObjectUserUnique &&
                !feedObjectUserUnique.seen &&
                feedObjectUserUnique.seenOnce
                  ? 1
                  : 0;
              return {
                streamUnreadIncrement:
                  acc.streamUnreadIncrement + streamUnreadIncrement,
                streamUnseenIncrement:
                  acc.streamUnseenIncrement + streamUnseenIncrement,
                messageUnreadCountIncrementForStreams: {
                  ...acc.messageUnreadCountIncrementForStreams,
                  ...(unreadCount !== undefined &&
                    unreadCount > 0 && {
                      [feedObjectDoc.id]: unreadCount,
                    }),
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
