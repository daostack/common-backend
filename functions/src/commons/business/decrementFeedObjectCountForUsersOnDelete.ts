import dayjs from "dayjs";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { DiscussionMessage } from "../../shared/interfaces";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";
import { getDiscussionFeedItems } from "./getFeedItems";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";

export const decrementFeedObjectCountForUsersOnDelete = async (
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

    const usersToUpdateInbox = new Set<string>();
    await Promise.all(
      commonFeedObjects.map(async ([feedObject, commonId]) => {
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
              feedObject.id,
              member.userId,
              commonId,
              false,
              dbConfig
            );

            if (!feedObjectUserUnique) return;

            let lastSeenAt = feedObjectUserUnique.lastSeenAt;
            const lastSeenId = feedObjectUserUnique.lastSeen?.id;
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
              lastSeenAt &&
              dayjs(deletedDiscussionMessage.createdAt.toDate()).isAfter(
                lastSeenAt.toDate()
              )
            ) {
              await commonFeedObjectUserUniqueDb.update(
                commonId,
                feedObjectUserUnique.id,
                {
                  count: Math.max(feedObjectUserUnique.count - 1, 0),
                },
                true,
                dbConfig
              );
              usersToUpdateInbox.add(member.userId);
            }
          })
        );
      })
    );

    await Promise.all(
      [...usersToUpdateInbox].map(async (userId) => {
        await userDb.update(
          userId,
          {
            inboxCounter: await getInboxCounter(userId),
          },
          dbConfig
        );
      })
    );
  });
};
