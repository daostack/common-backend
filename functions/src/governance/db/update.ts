import { Timestamp, Transaction } from 'firebase-admin/firestore';


import { Governance } from '../../shared/interfaces/governance/Governance';
import { get } from './get';
import { GovernanceCollection } from './GovernanceCollection';
import { RecursivePartial } from '../../shared/utils/RecursivePartial';

type UpdatableGovernanceFields = RecursivePartial<Omit<Governance, 'commonId' | 'createdAt' | 'id'>>

type UpdateGovernanceSettings = {
    method: 'merge' | 'update';
}

export const updateGovernance = async (governanceId: string, governanceUpdate: UpdatableGovernanceFields, settings?: UpdateGovernanceSettings) => {
    await get({ governanceId }, true);

    const governanceDoc = { ...governanceUpdate, updatedAt: Timestamp.now(), };

    const updateMethod = settings?.method ?? 'merge';
    if (updateMethod === 'update') {
        // @ts-expect-error - there is an issue with the recursive partial type
        await GovernanceCollection.doc(governanceId).update(governanceDoc);
    } else if (updateMethod === 'merge') {
        await GovernanceCollection.doc(governanceId).set(governanceDoc as Governance, { merge: true });
    }

    return governanceDoc;
};

/**
 * Updates the governance in the scope of transaction
 */
export const updateGovernanceTransactional = async (
    transaction: Transaction,
    governanceId: string,
    governanceUpdate: UpdatableGovernanceFields
) => {
    const governanceDoc = {
        ...governanceUpdate,
        updatedAt: Timestamp.now(),
    };

    transaction.set<Governance>(GovernanceCollection.doc(governanceId), governanceDoc as Governance, { merge: true });

    return governanceDoc;
};
