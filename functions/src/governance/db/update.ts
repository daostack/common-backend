
import { Timestamp } from 'firebase-admin/firestore';

import { Governance } from '../../shared/interfaces/governance/Governance';
import { get } from './get';
import { GovernanceCollection } from './GovernanceCollection';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

type UpdatableGovernanceFields = Partial<Omit<Governance, 'commonId' | 'createdAt' | 'id'>>

export const updateGovernance = async (governanceId: string, governanceUpdate: UpdatableGovernanceFields, manager?: TransactionManager) => {
    await get({ governanceId }, true);

    const governanceDoc = { ...governanceUpdate, updatedAt: Timestamp.now(), };

    if (manager) {
        manager.set(GovernanceCollection.doc(governanceId), governanceDoc, { merge: true })
    } else {
        await GovernanceCollection.doc(governanceId).set(governanceDoc as Governance, { merge: true });
    }

    return governanceDoc;
};