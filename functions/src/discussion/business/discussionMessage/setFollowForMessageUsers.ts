import { inboxItemDb } from "../../../users/db/inbox";
import { isCommonMember } from "../../../commons/business";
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
import { getDiscussionFeedItems } from "../../../commons/business/getFeedItems";
import { commonFeedObjectUserUniqueDb } from "../../../commons/db/CommonFeedObjectUserUnique";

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

  const feedObjects = await getDiscussionFeedItems(discussion, {
    type: DbOperationType.NonAtomic,
  });

  await Promise.all(
    [...userIds].map(async (userId) => {
      try {
        await runManagerTransaction(async (manager) => {
          const dbConfig = {
            manager,
            type: DbOperationType.TransactionManager,
          } as const;

          let addedToInbox = false;
          await Promise.all(
            feedObjects.map(async ([feedObject, commonId]) => {
              const isMember = await isCommonMember(commonId, userId, false);
              if (!isMember) {
                return;
              }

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

              // Add to inbox once
              if (addedToInbox) {
                return;
              }

              addedToInbox = true;
              try {
                const feedObjectUserUnique =
                  await commonFeedObjectUserUniqueDb.get(
                    feedObject.id,
                    userId,
                    commonId,
                    false,
                    dbConfig
                  );
                const unread =
                  !feedObjectUserUnique ||
                  feedObjectUserUnique.count > 0 ||
                  !feedObjectUserUnique.seen;

                await inboxItemDb.add(
                  {
                    type: "FeedItemFollow",
                    itemId: follow.id,
                    userId,
                    commonId,
                    itemUpdatedAt: feedObject.updatedAt,
                    unread,
                    ...extractFeedItemDataForInbox(feedObject),
                  },
                  dbConfig
                );
              } catch (error) {
                if (!(error instanceof AlreadyExistsError)) {
                  throw error;
                }
              }
            })
          );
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
