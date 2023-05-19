import * as functions from 'firebase-functions';
import { isNil } from 'lodash';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { feedItemFollowsDb } from '../../users/db/feedItemFollows';
import { FeedItemFollowsSubcollection } from '../../users/db/feedItemFollows/FeedItemFollowsSubcollection';
import { commonFeedObjectUserUniqueDb } from '../db/CommonFeedObjectUserUnique';
import { CommonFeedObjectUserUniqueSubcollection } from '../db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection';
import { inboxItemDb } from '../../users/db/inbox';

export const onCommonMemberRemoved = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const { type, userId, objectId: commonId } = eventSnap.data() as IEvent;

        if (type === EVENT_TYPES.COMMON_MEMBER_REMOVED) {
            if (isNil(commonId) || isNil(userId)) return

            const followingFeedItems = (await FeedItemFollowsSubcollection(commonId).where("userId", "==", userId).get()).docs;

            if (followingFeedItems.length) {
                const promises = followingFeedItems.map(async (followingFeedItem) => {
                    try {
                        const deletedFollowId = await feedItemFollowsDb.delete(followingFeedItem.id, userId);
                    
                        if (deletedFollowId) await inboxItemDb.delete(userId, deletedFollowId)

                        return;
                    } catch (err) {
                        logger.error("An error occurred while deleting followingFeedItem", err);
                    }
                });

                await Promise.all(promises);
            }

            const feedItemsUserUnique = (await CommonFeedObjectUserUniqueSubcollection(commonId).where("userId", "==", userId).get()).docs;

            if (feedItemsUserUnique.length) {
                const promises = feedItemsUserUnique.map(async (feedItemUserUnique) => {
                    try {
                        return commonFeedObjectUserUniqueDb.delete(feedItemUserUnique.id, userId, commonId);
                    } catch (err) {
                        logger.error("An error occurred while deleting feedItemUserUnique", err);
                    }
                });

                await Promise.all(promises);
            }
        }
    });
