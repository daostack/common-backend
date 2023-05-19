import * as functions from 'firebase-functions';
import { isNil } from 'lodash';
import { discussionCollection } from '../../discussion/db/discussion/discussionCollection';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { DISCUSSION_PREDEFINED_TYPES } from '../../shared/enums/DISCUSSION';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { feedItemFollowsDb } from '../../users/db/feedItemFollows';
import { commonFeedDb } from '../db/commonFeed';
import { inboxItemDb } from '../../users/db/inbox';

export const onCommonMemberAdded = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const { type, userId, objectId: commonId } = eventSnap.data() as IEvent;

        if (type === EVENT_TYPES.COMMON_MEMBER_ADDED) {
            if (isNil(commonId) || isNil(userId)) return

            const [generalDiscussion] = (await discussionCollection
                .where("commonId", "==", commonId)
                .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.GENERAL)
                .get()).docs;

            if (generalDiscussion) {
                const feedItemId = generalDiscussion.id;
                const feedItem = await commonFeedDb.get(feedItemId, commonId, true);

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
        }
    });
