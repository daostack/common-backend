import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { Discussion } from '../../shared/interfaces/discussions/Discussion';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { countDiscussions } from '../business/discussion/countDiscussions';
import { auditLogsCollection } from '../../shared/collections/auditLogsCollection';


export const onDiscussionDeleted = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Discussion}/{id}`)
    .onDelete(async (snap) => {
        const discussion = snap.data() as Discussion;
        await auditLogsCollection.add({
            collection: COLLECTIONS.Discussion,
            resource: discussion,
            resourceId: discussion.id,
            operation:"DeleteDocument",
            timeStamp: new Date()
        });
        await countDiscussions(discussion.commonId, -1);
    });
