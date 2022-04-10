import { firestore } from 'firebase-admin';
import { UpdatableEntity } from '../../shared/types/UpdatableEntity';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';
import { CommonsCollection } from './';



/**
 * Updates the common in the backing store
 *
 * @param common - The updated common
 */
export const update = async (common: CommonUpdate, commonId: string): Promise<CommonUpdate> => {
    if (typeof common.balance === 'number') {
        logger.warn('Only *FieldIncrement* is allowed for a balance related updates', { common });

        delete common.balance;
        delete common.reservedBalance;
        delete common.raised;
    }

    const updatingCommonEntity: UpdatableEntity<CommonUpdate> = {
        ...common,

        updatedAt: firestore.Timestamp.now(),
    };

    await CommonsCollection
        .doc(commonId)
        .update(updatingCommonEntity);

    return updatingCommonEntity;
};
