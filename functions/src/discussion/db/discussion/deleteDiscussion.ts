import { EVENT_TYPES } from '../../../shared/enums';
import { createEvent } from '../../../util/db';
import { discussionCollection } from './discussionCollection'

export const deleteDiscussion = async (discussionId: string) => {
    await discussionCollection
      .doc(discussionId)
      .update({
        deletedAt: new Date(),
        updatedAt: new Date(),
        isDeleted: true,
      });
    await createEvent({
        objectId: discussionId,
        type: EVENT_TYPES.DISCUSSION_DELETED,
    });
}