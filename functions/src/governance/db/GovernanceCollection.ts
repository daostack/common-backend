import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums';
import { Governance } from "../../shared/interfaces";


export const GovernanceCollection = db.collection(COLLECTIONS.Governance)
    .withConverter<Governance>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Governance {
            return snapshot.data() as Governance;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });
