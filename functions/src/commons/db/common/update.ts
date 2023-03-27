import { Timestamp } from 'firebase-admin/firestore';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { Common, CommonUpdate } from '../../../shared/interfaces/commons/Common';
import { CommonsCollection } from "./CommonsCollection"

/**
 * Updates the common in the backing store
 * 
 * Not usable to update balance related properties
 *
 * @param common - The updated common
 */
export const update = async (common: CommonUpdate, commonId: string, setUpdatedAt = true, manager?: TransactionManager): Promise<CommonUpdate> => {
    delete common.balance;
    delete common.reservedBalance;
    delete common.raised;

    const updatingCommonEntity: { updatedAt?: Timestamp } & CommonUpdate = {
        ...common,
    };

    if (setUpdatedAt) updatingCommonEntity.updatedAt = Timestamp.now();

    if (manager) {
        manager.update(CommonsCollection
            .doc(commonId), updatingCommonEntity)
    } else {
        await CommonsCollection
            .doc(commonId)
            .update(updatingCommonEntity);
    }

    return updatingCommonEntity;
};

export type UpdateReserves = Pick<Common, 'reservedBalance'>

export const updateReserves = async (_update: UpdateReserves, commonId: string, manager?: TransactionManager) => {
    const update: UpdateReserves = {
        reservedBalance: _update.reservedBalance
    }

    if (manager) {
        manager.set(CommonsCollection
            .doc(commonId), update, { merge: true})
    } else {
        await CommonsCollection
            .doc(commonId)
            .set(update, { merge: true});
    }
}