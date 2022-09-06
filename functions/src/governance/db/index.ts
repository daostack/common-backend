import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Governance } from "../../shared/interfaces/governance/Governance";
import { create } from './create';
import { get, getGovernanceTransactional } from './get';
import { updateGovernance, updateGovernanceTransactional } from './update';


export const GovernanceCollection = db.collection(COLLECTIONS.Governance)
    .withConverter<Governance>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Governance {
            return snapshot.data() as Governance;
        },

        toFirestore(object: Partial<Governance>): FirebaseFirestore.DocumentData {
            return object;
        }
    });

export const governanceDb = {
    create,
    get,
    update: updateGovernance,
    transactional: {
        get: getGovernanceTransactional,
        update: updateGovernanceTransactional
    }
}