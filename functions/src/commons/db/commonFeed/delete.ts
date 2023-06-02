
import { EVENT_TYPES } from '../../../shared/enums';
import { createEvent } from '../../../util/db';
import { CommonFeedSubcollection } from './CommonFeedSubcollection';

/**
 * 
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
export const deleteCommonFeedObject = async (id: string, commonId: string, discussionId: string) => {
    if (!id) return undefined;
    if (!commonId) return undefined;

    logger.notice(`Deleting common feed object with ID: ${id}`);

    const feedObjects = (await CommonFeedSubcollection(commonId).where('data.id', '==', id).get()).docs

    await Promise.all(feedObjects.map(async feedObject => {
        await feedObject.ref.update({
            isDeleted: true,
            deletedAt: new Date(),
            updatedAt: new Date(),
        })
        await createEvent({
            type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
            objectIds: [commonId, feedObject.id, discussionId],
        });
    }))
};
