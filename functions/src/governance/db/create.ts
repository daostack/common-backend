import { Timestamp } from 'firebase-admin/firestore';
import { GovernanceCollection } from './GovernanceCollection';
import { BaseEntity } from '../../shared/interfaces';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { CommonError } from '../../util/errors';
import { v4 } from 'uuid';
import { DbOperationConfig, setOperation } from '../../util/db/operations';


export const create = async (governance: Omit<Governance, keyof BaseEntity>, config?: DbOperationConfig): Promise<Governance> => {
    const id = v4();

    const governanceDoc: Governance = {
        id,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        ...governance
    };


    try {
        await setOperation(config, GovernanceCollection.doc(id), governanceDoc, { merge: false });
    } catch (e) {
        throw new CommonError('Could not create governance', e);
    }

    return { ...governanceDoc, id };
};
