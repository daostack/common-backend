import { InferType } from "yup";
import { FeedObjectTypes } from "../../shared/interfaces";
import { followFeedItemRequest } from "../controllers/followFeedItem";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { inboxItemDb } from "../db/inbox";
import { AlreadyExistsError, CommonError } from "../../util/errors";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { getInboxCounter } from "../business/getInboxCounter";
import { userDb } from "../db";
import { DbOperationType, runManagerTransaction } from "../../util";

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

      await inboxItemDb.add(
        {
          type: "FeedItemFollow",
          itemId: follow.id,
          userId,
          updatedAt: feedItem.updatedAt,
        },
        dbConfig
      );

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

      const deletedFollow = await feedItemFollowsDb.delete(
        feedItemId,
        userId,
        dbConfig
      );
      await inboxItemDb.delete(userId, deletedFollow.id, dbConfig);
    });
    await userDb.update(userId, {
      inboxCounter: await getInboxCounter(userId),
    });
  }
};
