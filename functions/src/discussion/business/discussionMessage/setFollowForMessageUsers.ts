import { inboxItemDb } from "../../../users/db/inbox";
import { isCommonMember } from "../../../commons/business";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import {
  DiscussionMessage,
  DiscussionMessageOwnerType,
} from "../../../shared/interfaces";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { discussionDb } from "../../db";
import { getInboxCounter } from "../../../users/business/getInboxCounter";
import { userDb } from "../../../users/db";
import {
  AlreadyExistsError,
  DbOperationType,
  runManagerTransaction,
} from "../../../util";
import { extractFeedItemDataForInbox } from "../../../users/business/feedItemInbox";

export const setFollowForMessageUsers = async (
  discussionMessage: DiscussionMessage
) => {
  const userIds = new Set(discussionMessage.mentions || []);

  if (discussionMessage.ownerType == DiscussionMessageOwnerType.User) {
    userIds.add(discussionMessage.ownerId);
  }

  const discussion = await discussionDb.getDiscussion(
    discussionMessage.discussionId,
    true
  );

  const feedObject = await commonFeedDb.get(
    {
      id: discussion?.proposalId || discussion.id,
      commonId: discussionMessage.commonId,
    },
    true
  );

  await Promise.all(
    [...userIds].map(async (userId) => {
      try {
        await isCommonMember(discussionMessage.commonId, userId, true);
        await runManagerTransaction(async (manager) => {
          const dbConfig = {
            manager,
            type: DbOperationType.TransactionManager,
          } as const;
          const follow = await feedItemFollowsDb.add(
            {
              type: feedObject.data.type,
              feedItemId: feedObject.id,
              emailSubscribed: true,
              pushSubscribed: true,
              commonId: discussionMessage.commonId,
            },
            userId,
            dbConfig
          );

          try {
            await inboxItemDb.add(
              {
                type: "FeedItemFollow",
                itemId: follow.id,
                userId,
                updatedAt: feedObject.updatedAt,
                ...extractFeedItemDataForInbox(feedObject),
              },
              dbConfig
            );
          } catch (error) {
            if (!(error instanceof AlreadyExistsError)) {
              throw error;
            }
          }
        });

        await userDb.update(userId, {
          inboxCounter: await getInboxCounter(userId),
        });
      } catch (err) {
        logger.error("user mentioned is not a common member", err);
      }
    })
  );
};
