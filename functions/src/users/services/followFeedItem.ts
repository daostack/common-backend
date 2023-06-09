import { InferType } from "yup";
import { FeedObjectTypes } from "../../shared/interfaces";
import { followFeedItemRequest } from "../controllers/followFeedItem";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { inboxItemDb } from "../db/inbox";
import { CommonError } from "../../util/errors";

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
    const existingFollow = await feedItemFollowsDb.get(
      feedItemId,
      userId,
      false
    );

    if (existingFollow) throw new CommonError("Already following item");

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
      await inboxItemDb.add({
        type: "FeedItemFollow",
        itemId: follow.id,
        userId,
        updatedAt: follow.updatedAt,
      });
    }

    return follow;
  } else if (action === "unfollow") {
    const deletedFollowId = await feedItemFollowsDb.delete(feedItemId, userId);

    if (deletedFollowId) {
      await inboxItemDb.delete(userId, deletedFollowId);
    }
  }
};
