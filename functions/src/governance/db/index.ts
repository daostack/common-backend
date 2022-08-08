import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Governance } from "../../shared/interfaces/governance/Governance";
import { create } from './create';
import { get, getGovernanceTransactional } from './get';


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
    transactional: {
        get: getGovernanceTransactional
    }
}