
import { CommonMembersSubcollection } from './CommonFeedSubcollection';

/**
 * 
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
export const deleteCommonFeedObject = async (id: string, commonId: string) => {
    if (!id) return undefined;
    if (!commonId) return undefined;

    logger.notice(`Deleting common feed object with ID: ${id}`);

    const feedObjects = (await CommonMembersSubcollection(commonId).where('data.id', '==', id).get()).docs

    await Promise.all(feedObjects.map(async feedObject => feedObject.ref.delete()))
};
