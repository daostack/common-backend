import { CommonFeedObjectUserUnique } from '../../../shared/interfaces/commons/CommonFeedObjectUserUnique';
import { NotFoundError } from '../../../util/errors';
import { CommonFeedObjectUserUniqueSubcollection } from './CommonFeedObjectUserUniqueSubcollection';

/**
 * 
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
async function get(id: string, userId: string, commonId: string, throws: true): Promise<CommonFeedObjectUserUnique | never>;
async function get(id: string, userId: string, commonId: string, throws: false): Promise<CommonFeedObjectUserUnique | undefined>;
async function get(id: string, userId: string, commonId: string, throws: boolean) {
    if (!id) return undefined;
    if (!commonId) return undefined;

    const uniqueFeedObjects = (await CommonFeedObjectUserUniqueSubcollection(commonId)
        .where('feedObjectId', '==', id)
        .where('userId', '==', userId)
        .get()).docs || [];

    if (throws === true) {
        if (uniqueFeedObjects[0]) return uniqueFeedObjects[0].data() as CommonFeedObjectUserUnique
        else throw new NotFoundError(id, 'CommonFeedObjectUserUnique');
    };

    return uniqueFeedObjects[0]?.data();
}

export { get }