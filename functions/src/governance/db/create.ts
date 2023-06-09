import { Timestamp } from 'firebase-admin/firestore';
import { GovernanceCollection } from './GovernanceCollection';
import { BaseEntity , Governance } from '../../shared/interfaces';
import { CommonError } from '../../util/errors';
import { v4 } from 'uuid';


export const create = async (governance: Omit<Governance, keyof BaseEntity>): Promise<Governance> => {
    const id = v4();

    const governanceDoc: Governance = {
        id,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        ...governance
    };


    try {
        await GovernanceCollection.doc(id).set(governanceDoc, { merge: false });
    } catch (e) {
        throw new CommonError('Could not create governance', e);
    }

    return { ...governanceDoc, id };
};
