import admin, { firestore } from 'firebase-admin';
import Transaction = admin.firestore.Transaction;


import { Governance } from '../../shared/interfaces/governance/Governance';
import { get } from './get';
import { GovernanceCollection } from './GovernanceCollection';
import { RecursivePartial } from '../../shared/utils/RecursivePartial';


export type UpdatableGovernanceFields = RecursivePartial<Omit<Governance, 'commonId' | 'createdAt' | 'id'>>


export const updateGovernance = async (governanceId: string, governanceUpdate: UpdatableGovernanceFields) => {
    await get({ governanceId }, true);

    const governanceDoc = { ...governanceUpdate, updatedAt: firestore.Timestamp.now(), };

    await GovernanceCollection.doc(governanceId).set(governanceDoc as Governance, { merge: true });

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
        updatedAt: firestore.Timestamp.now(),
    };

    transaction.set<Governance>(GovernanceCollection.doc(governanceId), governanceDoc as Governance, { merge: true });

    return governanceDoc;
};
