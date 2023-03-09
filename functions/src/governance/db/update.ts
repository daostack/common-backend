import { Timestamp, Transaction, UpdateData } from 'firebase-admin/firestore';


import { Governance } from '../../shared/interfaces/governance/Governance';
import { get } from './get';
import { GovernanceCollection } from './GovernanceCollection';
import { RecursivePartial } from '../../shared/utils/RecursivePartial';


type UpdatableGovernanceFields = RecursivePartial<Omit<Governance, 'commonId' | 'createdAt' | 'id'>>
export const updateGovernance = async (governanceId: string, governanceUpdate: UpdatableGovernanceFields) => {
    await get({ governanceId }, true);

    const governanceDoc = { ...governanceUpdate, updatedAt: Timestamp.now(), };

    await GovernanceCollection.doc(governanceId).set(governanceDoc as Governance, { merge: true });

    return governanceDoc;
};

type UpdatableExistingGovernanceFields = Partial<Omit<Governance, 'commonId' | 'createdAt' | 'id'>>
export const updateExistingGovernance = async (governanceId: string, governanceUpdate: UpdatableExistingGovernanceFields) => {
    await get({ governanceId }, true);

    const governanceDoc = { ...governanceUpdate, updatedAt: Timestamp.now(), };

    await GovernanceCollection.doc(governanceId).update(governanceDoc as UpdateData<Governance>);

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
