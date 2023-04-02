import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';

import { DiscussionMessage } from '../../shared/interfaces/discussions/DiscussionMessage';
import { countDiscussionMessages } from '../business/discussionMessage/countDiscussionMessages';
import { setFollowForMentionedUsers } from '../business/discussionMessage/setFollowForMentionedUsers';
import { updateLastMessage } from '../business/discussion/updateLastMessage';
import { incrementFeedObjectCountForUsers } from '../../commons/business/incrementFeedObjectCountForUser';


export const watchForNewMessages = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
    .onCreate(async (snap) => {
        const discussionMessage = snap.data() as DiscussionMessage;
        await updateLastMessage(discussionMessage.discussionId)
        await countDiscussionMessages(discussionMessage, +1);
        await incrementFeedObjectCountForUsers(discussionMessage.id)
        await setFollowForMentionedUsers(discussionMessage);
        await createEvent({
            userId: discussionMessage.ownerId,
            objectId: snap.id,
            type: EVENT_TYPES.MESSAGE_CREATED
        });
    });
