import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { Proposal } from '../../../shared/interfaces/proposals/Proposal';


export const ProposalsCollection = db.collection(COLLECTIONS.Proposals)
    .withConverter<Proposal>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<Proposal>) {
            return snapshot.data();
        },

        toFirestore(object) {
            return object;
        }
    });