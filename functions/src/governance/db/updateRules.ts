import { firestore } from 'firebase-admin';
import { get } from './get';
import { GovernanceCollection } from './GovernanceCollection';
import { UnstructuredRules } from '../../shared/schemas/governance/governanceTemplate/unstructuredRules'

export const updateRules = async (governanceId: string, governanceRulesUpdate: UnstructuredRules) => {
    const currGovernanceDoc = await get({ governanceId }, true);

    const governanceDoc = { ...currGovernanceDoc, governanceRulesUpdate, updatedAt: firestore.Timestamp.now(), };

    await GovernanceCollection.doc(governanceId).set(governanceDoc, { merge: true });

    return governanceDoc;
};