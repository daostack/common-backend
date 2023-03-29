import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { Discussion } from '../../shared/interfaces/discussions/Discussion';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';

import { countDiscussions } from '../business/discussion/countDiscussions';

export const onDiscussionCreated = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Discussion}/{id}`)
    .onCreate(async (discussionSnap) => {
        const discussion = discussionSnap.data() as Discussion;
        await countDiscussions(discussion.commonId, +1)
    });
