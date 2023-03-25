import { InferType } from "yup";
import { FeedObjectTypes } from "../../shared/interfaces/commons/CommonFeedObject";
import { followFeedItemRequest } from "../controllers/followFeedItem";
import { FeedItemFollowsDb } from "../db/feedItemFollows";

export const followFeedItem = async (payload: InferType<typeof followFeedItemRequest> & { type: FeedObjectTypes }) => {
    const { userId, pushSubscribed, emailSubscribed, action, feedItemId, commonId, type } = payload;

    if (action === 'follow') {
        const existingFollow = await FeedItemFollowsDb.get(feedItemId, userId, false);

        if (existingFollow) {
            return await FeedItemFollowsDb.update({ pushSubscribed, emailSubscribed, feedItemId, commonId, type }, feedItemId, userId);
        } else {
            return await FeedItemFollowsDb.add({ pushSubscribed, emailSubscribed: emailSubscribed || false, feedItemId, commonId, type }, userId);
        }

    } else if (action === 'unfollow') {
        await FeedItemFollowsDb.delete(feedItemId, userId);
    }
}
