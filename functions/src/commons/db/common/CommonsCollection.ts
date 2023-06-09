import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { Common } from '../../../shared/interfaces';


export const CommonsCollection = db.collection(COLLECTIONS.Commons)
    .withConverter<Common>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<Common>): Common {
            return snapshot.data()
        },

        toFirestore(object: any): FirebaseFirestore.DocumentData {
            return object;
        }
    });