import { Timestamp, Transaction } from 'firebase-admin/firestore';
import { DbOperationConfig, updateOperation } from '../../../util/db/operations';
import { CommonUpdate } from '../../../shared/interfaces/commons/Common';
import { CommonsCollection } from "./CommonsCollection"

/**
 * Updates the common in the backing store
 * 
 * Not usable to update balance related properties
 *
 * @param common - The updated common
 */
export const update = async (common: CommonUpdate, commonId: string, setUpdatedAt = true, config?: DbOperationConfig): Promise<CommonUpdate> => {
    delete common.balance;
    delete common.reservedBalance;
    delete common.raised;

    const updatingCommonEntity: { updatedAt?: Timestamp } & CommonUpdate = {
        ...common,
    };

    if (setUpdatedAt) updatingCommonEntity.updatedAt = Timestamp.now(),

    await updateOperation(config, CommonsCollection.doc(commonId), updatingCommonEntity)

    return updatingCommonEntity;
};

export const updateCommonTransactional = async (transaction: Transaction, common: CommonUpdate, commonId: string, setUpdatedAt = true): Promise<CommonUpdate> => {
    delete common.balance;
    delete common.reservedBalance;
    delete common.raised;

    const updatingCommonEntity: { updatedAt?: Timestamp } & CommonUpdate = {
        ...common,
    };

    if (setUpdatedAt) updatingCommonEntity.updatedAt = Timestamp.now(),

        transaction.set(CommonsCollection
            .doc(commonId), updatingCommonEntity, { merge: true })

    return updatingCommonEntity;
};
