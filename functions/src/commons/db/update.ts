import { firestore } from 'firebase-admin';
import { UpdatableEntity } from '../../shared/types/UpdatableEntity';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';
import { CommonsCollection } from './';

/**
 * Updates the common in the backing store
 * 
 * Not usable to update balance related properties
 *
 * @param common - The updated common
 */
export const update = async (common: CommonUpdate, commonId: string): Promise<CommonUpdate> => {
    delete common.balance;
    delete common.reservedBalance;
    delete common.raised;

    const updatingCommonEntity: UpdatableEntity<CommonUpdate> = {
        ...common,

        updatedAt: firestore.Timestamp.now(),
    };

    await CommonsCollection
        .doc(commonId)
        .update(updatingCommonEntity);

    return updatingCommonEntity;
};
