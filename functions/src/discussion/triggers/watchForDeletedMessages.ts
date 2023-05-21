import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs';

import { COLLECTIONS } from '../../shared/enums';

import { DiscussionMessage } from '../../shared/interfaces';
import { countDiscussionMessages } from '../business/discussionMessage/countDiscussionMessages';


export const watchForDeletedMessages = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
    .onDelete(async (snap) => {
        const discussionMessage = snap.data() as DiscussionMessage;
        await countDiscussionMessages(discussionMessage, -1);
    });
