import { CommonFeedObject } from '../../../shared/interfaces/commons/CommonFeedObject';
import { NotFoundError } from '../../../util/errors';
import { CommonFeedSubcollection } from './CommonFeedSubcollection';

/**
 * 
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
async function get(id: string, commonId: string, throws: true): Promise<CommonFeedObject | never>;
async function get(id: string, commonId: string, throws: false): Promise<CommonFeedObject | undefined>;
async function get(id: string, commonId: string, throws: boolean) {
    if (!id) return undefined;
    if (!commonId) return undefined;

    const commonFeedObject = (await CommonFeedSubcollection(commonId)
        .where('data.id', '==', id)
        .get()).docs || [];

    if (throws === true) {
        if (commonFeedObject[0]) return commonFeedObject[0].data() as CommonFeedObject
        else throw new NotFoundError(id, 'CommonFeedObject');
    };

    return commonFeedObject[0]?.data();
}


/**
 * 
 * @param getByObjectId the id of the doc type - the id of the feed object
 */
async function getByObjectId(id: string, commonId: string, throws: true): Promise<CommonFeedObject | never>;
async function getByObjectId(id: string, commonId: string, throws: false): Promise<CommonFeedObject | undefined>;
async function getByObjectId(id: string, commonId: string, throws: boolean) {
    if (!id) return undefined;
    if (!commonId) return undefined;

    const commonFeedObject = (await CommonFeedSubcollection(commonId)
        .doc(id)
        .get());

    if (throws === true) {
        if (commonFeedObject) return commonFeedObject.data() as CommonFeedObject
        else throw new NotFoundError(id, 'CommonFeedObject');
    };

    return commonFeedObject?.data();
}

export { get, getByObjectId }