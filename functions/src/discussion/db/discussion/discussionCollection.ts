import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { Discussion } from '../../../shared/interfaces';


export const discussionCollection = db.collection(COLLECTIONS.Discussion)
    .withConverter<Discussion>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Discussion {
            return snapshot.data() as Discussion;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });