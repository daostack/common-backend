import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { onDiscussionDeleted as handleDiscussionDeleted } from '../business/discussion/onDiscussionDeleted';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { discussionDb } from '../db';

export const onDiscussionDeleted = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type !== EVENT_TYPES.DISCUSSION_DELETED || !event?.objectId) return;

        const discussion = await discussionDb.unsafe_getDiscussion(event.objectId, false);
        if (!discussion) return;

        await handleDiscussionDeleted(discussion);
    });
