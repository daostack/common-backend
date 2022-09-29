import { firestore } from 'firebase-admin';
import { GovernanceCollection } from './GovernanceCollection';
import { BaseEntity } from '../../shared/interfaces';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { CommonError } from '../../util/errors';
import { v4 } from 'uuid';


export const create = async (governance: Omit<Governance, keyof BaseEntity>): Promise<Governance> => {
    const id = v4();

    const governanceDoc: Governance = {
        id,
        createdAt: firestore.Timestamp.now(),
        updatedAt: firestore.Timestamp.now(),
        ...governance
    };


    try {
        await GovernanceCollection.doc(id).set(governanceDoc, { merge: false });
    } catch (e) {
        throw new CommonError('Could not create governance', e);
    }

    return { ...governanceDoc, id };
};
