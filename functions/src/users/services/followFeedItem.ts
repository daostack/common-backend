import { InferType } from "yup";
import { FeedObjectTypes } from "../../shared/interfaces";
import { followFeedItemRequest } from "../controllers/followFeedItem";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { inboxItemDb } from "../db/inbox";
import { CommonError } from "../../util/errors";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { getInboxCounter } from "../business/getInboxCounter";
import { userDb } from "../db";
import { db } from "../../settings";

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

    const follow = await feedItemFollowsDb.add(
      {
        pushSubscribed,
        emailSubscribed: emailSubscribed || false,
        feedItemId,
        commonId,
        type,
      },
      userId
    );

    if (follow) {
      await db.runTransaction(async (transaction) => {
        await inboxItemDb.transactional.add(
          {
            type: "FeedItemFollow",
            itemId: follow.id,
            userId,
            updatedAt: feedItem.updatedAt,
          },
          { transaction }
        );
      });

      await userDb.update(userId, {
        inboxCounter: await getInboxCounter(userId),
      });
    }

    return follow;
  } else if (action === "unfollow") {
    const deletedFollowId = await feedItemFollowsDb.delete(feedItemId, userId);

    if (deletedFollowId) {
      await inboxItemDb.delete(userId, deletedFollowId);
    }

    await userDb.update(userId, {
      inboxCounter: await getInboxCounter(userId),
    });
  }
};
