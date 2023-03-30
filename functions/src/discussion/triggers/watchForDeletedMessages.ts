import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';

import { DiscussionMessage } from '../../shared/interfaces/discussions/DiscussionMessage';
import { countDiscussionMessages } from '../business/discussionMessage/countDiscussionMessages';


export const watchForDeletedMessages = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
    .onDelete(async (snap) => {
        const discussionMessage = snap.data() as DiscussionMessage;
        await countDiscussionMessages(discussionMessage, -1);
    });
