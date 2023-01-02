import { CommonFeedObject } from '../../../shared/interfaces/commons/CommonFeedObject';
import { NotFoundError } from '../../../util/errors';
import { CommonMembersSubcollection } from './CommonFeedSubcollection';

/**
 * 
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
async function get(id: string, commonId: string, throws: true): Promise<CommonFeedObject | never>;
async function get(id: string, commonId: string, throws: false): Promise<CommonFeedObject | undefined>;
async function get(id: string, commonId: string, throws: boolean) {
    if (!id) return undefined;
    if (!commonId) return undefined;

    const commonFeedObject = (await CommonMembersSubcollection(commonId)
        .where('data.id', '==', id)
        .get()).docs || [];

    if (throws === true) {
        if (commonFeedObject[0]) return commonFeedObject[0].data() as CommonFeedObject
        else throw new NotFoundError(id, 'CommonFeedObject');
    };

    return commonFeedObject[0]?.data();
}

export { get }