import { InferType } from "yup";
import { Discussion, FeedObjectTypes } from "../../shared/interfaces";
import { followFeedItemRequest } from "../controllers/followFeedItem";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { inboxItemDb } from "../db/inbox";
import {
  AlreadyExistsError,
  CommonError,
  NotFoundError,
} from "../../util/errors";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { getInboxCounter } from "../business/getInboxCounter";
import { userDb } from "../db";
import { DbOperationType, runManagerTransaction } from "../../util";
import { extractFeedItemDataForInbox } from "../business/feedItemInbox";
import { discussionDb } from "../../discussion/db";
import { commonFeedObjectUserUniqueDb } from "../../commons/db/CommonFeedObjectUserUnique";
import { canAddFeedItemToInbox } from "../../commons/business/canAddFeedItemToInbox";

export const followFeedItem = async (
  payload: InferType<typeof followFeedItemRequest> & { type: FeedObjectTypes }
) => {
  const {
    userId,
    pushSubscribed,
    emailSubscribed,
    action,
    feedItemId,
    commonId,
    type,
  } = payload;

  if (action === "follow") {
    const [feedItem, existingFollow] = await Promise.all([
      commonFeedDb.getByObjectId(feedItemId, commonId, true),
      feedItemFollowsDb.get(feedItemId, userId, false),
    ]);

    if (existingFollow) {
      throw new CommonError("Already following item");
    }

    const follow = await runManagerTransaction(async (manager) => {
      const dbConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;

      const follow = await feedItemFollowsDb.add(
        {
          pushSubscribed,
          emailSubscribed: emailSubscribed || false,
          feedItemId,
          commonId,
          type,
        },
        userId,
        dbConfig
      );

      try {
        const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
          feedItem.id,
          userId,
          commonId,
          false,
          dbConfig
        );
        const unread =
          !feedObjectUserUnique ||
          feedObjectUserUnique.count > 0 ||
          !feedObjectUserUnique.seen;
        if (canAddFeedItemToInbox(feedItem)) {
          await inboxItemDb.add(
            {
              type: "FeedItemFollow",
              itemId: follow.id,
              commonId,
              userId,
              itemUpdatedAt: feedItem.updatedAt,
              unread,
              ...extractFeedItemDataForInbox(feedItem),
            },
            dbConfig
          );
        }
      } catch (err) {
        if (!(err instanceof AlreadyExistsError)) {
          throw err;
        }
      }

      return follow;
    }).catch((err) => {
      if (err instanceof AlreadyExistsError) {
        throw new CommonError("Already following item");
      }
      throw err;
    });

    await userDb.update(userId, {
      inboxCounter: await getInboxCounter(userId),
    });

    return follow;
  } else if (action === "unfollow") {
    await runManagerTransaction(async (manager) => {
      const dbConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;

      const feedItem = await commonFeedDb.getByObjectId(
        feedItemId,
        commonId,
        true
      );
      let discussion: Discussion | undefined;
      if (feedItem.data.type === FeedObjectTypes.Discussion) {
        discussion = await discussionDb.unsafe_getDiscussion(
          feedItem.data.id,
          false,
          dbConfig
        );
      } else if (feedItem.data.type === FeedObjectTypes.Proposal) {
        if (feedItem.data.discussionId) {
          discussion = await discussionDb.unsafe_getDiscussion(
            feedItem.data.discussionId,
            false,
            dbConfig
          );
        }
      }

      // Find all feed items that may be linked to a discussion
      const feedItemIds = new Set([feedItemId]);
      const discussionId = discussion?.id;
      if (discussionId && discussion?.linkedCommonIds) {
        await Promise.all(
          [discussion.commonId, ...discussion.linkedCommonIds].map(
            async (_commonId) => {
              if (_commonId === commonId) {
                return;
              }
              const feedItem = await commonFeedDb.get(
                { id: discussionId, commonId: _commonId },
                false,
                dbConfig
              );
              if (feedItem) {
                feedItemIds.add(feedItem.id);
              }
            }
          )
        );
      }

      await Promise.all(
        [...feedItemIds].map(async (feedItemId) => {
          try {
            const deletedFollow = await feedItemFollowsDb.delete(
              feedItemId,
              userId,
              dbConfig
            );
            await inboxItemDb.delete(userId, deletedFollow.id, dbConfig);
          } catch (err) {
            if (!(err instanceof NotFoundError)) {
              throw err;
            }
          }
        })
      );
    });
    await userDb.update(userId, {
      inboxCounter: await getInboxCounter(userId),
    });
  }
};
