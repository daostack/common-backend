import { Timestamp } from 'firebase-admin/firestore';
import { CommonFeedObjectUpdate } from '../../../shared/interfaces/commons/CommonFeedObject';
import { CommonFeedSubcollection } from './CommonFeedSubcollection';

/**
 * 
 * @param commonFeedObjectUpdateId the id of the object type - the `data.id` not the id of the feed object
 */
export const update = async (
    commonFeedObjectUpdate: CommonFeedObjectUpdate,
    commonFeedObjectUpdateId: string,
    commonId: string,
    setUpdatedAt = true) => {

    if (!commonId) return undefined

    const updatingCommonEntity: { updatedAt?: Timestamp } & CommonFeedObjectUpdate = {
        ...commonFeedObjectUpdate,
    };

    if (setUpdatedAt) updatingCommonEntity.updatedAt = Timestamp.now(),

        await Promise.all((await CommonFeedSubcollection(commonId)
            .where('data.id', '==', commonFeedObjectUpdateId)
            .get()).docs.map(async object => object.ref.set(updatingCommonEntity, { merge: true })))


    return updatingCommonEntity;
};
