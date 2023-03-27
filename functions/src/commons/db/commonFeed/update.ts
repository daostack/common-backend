import { Timestamp } from 'firebase-admin/firestore';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';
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
    setUpdatedAt = true, 
    manager?: TransactionManager) => {

    if (!commonId) return undefined

    const updatingCommonEntity = {
        ...commonFeedObjectUpdate,
    };

    if (setUpdatedAt) updatingCommonEntity.updatedAt = Timestamp.now();

    if (manager) {
        // TODO: Why is the update done on an array? shouldn't there be only one element with that commonFeedObjectUpdateId?
        (await manager.query(CommonFeedSubcollection(commonId)
            .where('data.id', '==', commonFeedObjectUpdateId))).docs.map(object => manager.set(object.ref, updatingCommonEntity, { merge: true }))
    } else {
        /** set all the  */
        await Promise.all((await CommonFeedSubcollection(commonId)
            .where('data.id', '==', commonFeedObjectUpdateId)
            .get()).docs.map(async object => object.ref.set(updatingCommonEntity, { merge: true })))
    }
    


    return updatingCommonEntity;
};
