import { InferType } from "yup";
import { FeedObjectTypes } from "../../shared/interfaces/commons/CommonFeedObject";
import { followFeedItemRequest } from "../controllers/followFeedItem";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { inboxItemDb } from "../db/inbox";
import { Timestamp } from "firebase-admin/firestore";

export const followFeedItem = async (payload: InferType<typeof followFeedItemRequest> & { type: FeedObjectTypes }) => {
    const { userId, pushSubscribed, emailSubscribed, action, feedItemId, commonId, type } = payload;

    if (action === 'follow') {
        const existingFollow = await feedItemFollowsDb.get(feedItemId, userId, false);

        if (existingFollow) {
            const follow = await feedItemFollowsDb.update({ pushSubscribed, emailSubscribed, feedItemId, commonId, type }, feedItemId, userId);

            if (follow?.id) { 
                await inboxItemDb.add({
                    type: 'FeedItemFollow',
                    itemId: follow.id,
                    userId,
                    updatedAt: Timestamp.now()
                })
            }
        } else {
            const follow = await feedItemFollowsDb.add({ pushSubscribed, emailSubscribed: emailSubscribed || false, feedItemId, commonId, type }, userId);

            if (follow) { 
                await inboxItemDb.add({
                    type: 'FeedItemFollow',
                    itemId: follow.id,
                    userId,
                    updatedAt: follow.updatedAt
                })
            }

            return follow
        }

    } else if (action === 'unfollow') {
        const deletedFollowId = await feedItemFollowsDb.delete(feedItemId, userId);

        if (deletedFollowId) {
            await inboxItemDb.delete(userId, deletedFollowId)
        } 
    }
}
