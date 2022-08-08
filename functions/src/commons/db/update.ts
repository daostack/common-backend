import { firestore } from 'firebase-admin';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';
import { CommonsCollection } from './';

/**
 * Updates the common in the backing store
 * 
 * Not usable to update balance related properties
 *
 * @param common - The updated common
 */
export const update = async (common: CommonUpdate, commonId: string, setUpdatedAt = true): Promise<CommonUpdate> => {
    delete common.balance;
    delete common.reservedBalance;
    delete common.raised;

    const updatingCommonEntity: { updatedAt?: firestore.Timestamp } & CommonUpdate = {
        ...common,
    };

    if (setUpdatedAt) updatingCommonEntity.updatedAt = firestore.Timestamp.now(),

        await CommonsCollection
            .doc(commonId)
            .update(updatingCommonEntity);

    return updatingCommonEntity;
};
