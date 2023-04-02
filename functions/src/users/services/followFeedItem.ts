import { InferType } from "yup";
import { FeedObjectTypes } from "../../shared/interfaces/commons/CommonFeedObject";
import { followFeedItemRequest } from "../controllers/followFeedItem";
import { feedItemFollowsDb } from "../db/feedItemFollows";

export const followFeedItem = async (payload: InferType<typeof followFeedItemRequest> & { type: FeedObjectTypes }) => {
    const { userId, pushSubscribed, emailSubscribed, action, feedItemId, commonId, type } = payload;

    if (action === 'follow') {
        const existingFollow = await feedItemFollowsDb.get(feedItemId, userId, false);

        if (existingFollow) {
            return await feedItemFollowsDb.update({ pushSubscribed, emailSubscribed, feedItemId, commonId, type }, feedItemId, userId);
        } else {
            return await feedItemFollowsDb.add({ pushSubscribed, emailSubscribed: emailSubscribed || false, feedItemId, commonId, type }, userId);
        }

    } else if (action === 'unfollow') {
        await feedItemFollowsDb.delete(feedItemId, userId);
    }
}
