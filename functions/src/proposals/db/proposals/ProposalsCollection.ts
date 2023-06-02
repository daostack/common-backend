import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { Proposal } from '../../../shared/interfaces';


export const ProposalsCollection = db.collection(COLLECTIONS.Proposals)
    .withConverter<Proposal>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<Proposal>) {
            return snapshot.data();
        },

        toFirestore(object) {
            return object;
        }
    });