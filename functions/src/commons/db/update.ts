import { firestore } from 'firebase-admin';
import { IUpdatableCommon } from '../../shared/interfaces/commons/IUpdatableCommon';
import { CommonsCollection } from './';

/**
 * Updates the common in the backing store
 *
 * @param common - The updated common
 */
export const update = async (common: IUpdatableCommon, setUpdatedAt: boolean = true ): Promise<IUpdatableCommon> => {
    if (typeof common.balance === 'number') {
        logger.warn('Only *FieldIncrement* is allowed for a balance update', { common });
       delete common.balance;
    }

    const updatingCommonEntity: IUpdatableCommon = {
        ...common,
    };
    if ( setUpdatedAt ) updatingCommonEntity.updatedAt = firestore.Timestamp.now(),

    await CommonsCollection
        .doc(updatingCommonEntity.id)
        .update(updatingCommonEntity);

    return updatingCommonEntity;
};
