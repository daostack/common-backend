import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Governance } from "../../shared/interfaces/governance/Governance";
import { create } from './create';
import { get } from './get';


export const GovernanceCollection = db.collection(COLLECTIONS.Governance)
    .withConverter<Governance>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Governance {
            return { ...snapshot.data(), id: snapshot.id } as Governance;
        },

        toFirestore(object: Partial<Governance>): FirebaseFirestore.DocumentData {
            return object;
        }
    });

export const GovernanceDb = { create, get }