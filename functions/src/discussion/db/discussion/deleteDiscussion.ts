import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { discussionCollection } from './discussionCollection'

export const deleteDiscussion = async (discussionId: string) => {
    await discussionCollection.doc(discussionId).update({ deletedAt: new Date(), isDeleted: true })
    await createEvent({
        objectId: discussionId,
        type: EVENT_TYPES.DISCUSSION_DELETED,
    });
}