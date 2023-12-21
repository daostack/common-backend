import dayjs from "dayjs";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { DiscussionMessage } from "../../shared/interfaces";
import { incrementMemberStreamCounts } from "./incrementMemberStreamCounts";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { getDiscussionFeedItems } from "./getFeedItems";
import { isFeedObjectVisibleToMember } from "./isFeedObjectVisibleToMember";

export const decrementStreamCountForUsersOnMessageDeleted = async (
  deletedDiscussionMessage: DiscussionMessage
) => {
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    const nonAtomicDbConfig: DbOperationConfig = {
      type: DbOperationType.NonAtomic,
    };
    const discussion = await discussionDb.getDiscussion(
      deletedDiscussionMessage.discussionId,
      true,
      nonAtomicDbConfig
    );

    const commonFeedObjects = await getDiscussionFeedItems(
      discussion,
      nonAtomicDbConfig
    );

    await Promise.all(
      commonFeedObjects.map(async ([commonFeedObject, commonId]) => {
        const commonMembers = await CommonMembersSubcollectionDb.getMany(
          {
            commonId,
          },
          false,
          nonAtomicDbConfig
        );
        await Promise.all(
          commonMembers.map(async (member) => {
            const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
              commonFeedObject.id,
              member.userId,
              commonId,
              false,
              dbConfig
            );

            let lastSeenAt = feedObjectUserUnique?.lastSeenAt;
            const lastSeenId = feedObjectUserUnique?.lastSeen?.id;
            if (lastSeenId) {
              const currentLastSeenObject =
                await discussionMessageDb.getDiscussionMessage(
                  lastSeenId,
                  false,
                  nonAtomicDbConfig
                );
              if (currentLastSeenObject?.createdAt) {
                lastSeenAt = currentLastSeenObject?.createdAt;
              }
            }

            if (
              !lastSeenAt ||
              dayjs(deletedDiscussionMessage.createdAt.toDate()).isAfter(
                lastSeenAt.toDate()
              )
            ) {
              const memberInTransaction =
                await CommonMembersSubcollectionDb.get(
                  {
                    commonId,
                    userId: member.userId,
                  },
                  true,
                  dbConfig
                );

              if (
                !isFeedObjectVisibleToMember(
                  commonFeedObject,
                  memberInTransaction
                )
              ) {
                return;
              }
              const streamUnreadCount =
                (memberInTransaction.unreadCountByStream || {})[
                  commonFeedObject.id
                ] || 0;
              const streamIncrement = streamUnreadCount === 1 ? -1 : 0;
              const messageUnreadCountIncrement = -1;
              await incrementMemberStreamCounts(
                {
                  commonId,
                  member: memberInTransaction,
                  streamUnreadIncrement: streamIncrement,
                  messageUnreadCountIncrement,
                  commonFeedObjectId: commonFeedObject.id,
                },
                dbConfig
              );
            }
          })
        );
      })
    );
  });
};
