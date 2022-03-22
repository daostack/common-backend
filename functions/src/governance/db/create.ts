import { firestore } from 'firebase-admin';
import { GovernanceCollection } from '.';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { CommonError } from '../../util/errors';
import { v4 } from 'uuid';


export const create = async (governance: Omit<Governance, BaseEntity>): Promise<Governance> => {

    const governanceDoc: Omit<Governance, 'id'> = {
        createdAt: firestore.Timestamp.now(),
        updatedAt: firestore.Timestamp.now(),
        ...governance
    };

    const id = v4();

    try {
        await GovernanceCollection.doc(id).set(governanceDoc, { merge: false });
    } catch (e) {
        throw new CommonError('Could not create governance', e);
    }

    return { ...governanceDoc, id };
};
