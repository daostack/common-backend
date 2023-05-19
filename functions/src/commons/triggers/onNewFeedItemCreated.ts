import * as functions from 'firebase-functions';
import { isNil } from 'lodash';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { feedItemFollowsDb } from '../../users/db/feedItemFollows';
import { commonFeedDb } from '../db/commonFeed';
import { inboxItemDb } from '../../users/db/inbox';

export const onNewFeedItemCreated = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const { type, objectIds = [], userId } = eventSnap.data() as IEvent;

        if (type === EVENT_TYPES.NEW_FEED_ITEM_CREATED) {
            const [commonId, feedItemId] = objectIds;

            if (isNil(commonId) || isNil(feedItemId) || isNil(userId)) return

            const feedItem = await commonFeedDb.getByObjectId(feedItemId, commonId, true);

            const follow = await feedItemFollowsDb.add({
                type: feedItem.data.type,
                feedItemId: feedItem.id,
                emailSubscribed: true,
                pushSubscribed: true,
                commonId
            }, userId)

            if (follow) {
                await inboxItemDb.add({
                    type: 'FeedItemFollow',
                    itemId: follow.id,
                    userId,
                    updatedAt: feedItem.updatedAt
                })
            }
        }
    });
