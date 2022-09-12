import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Common } from '../../shared/interfaces/commons/Common';


export const CommonsCollection = db.collection(COLLECTIONS.Commons)
    .withConverter<Common>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<Common>): Common {
            return snapshot.data()
        },

        toFirestore(object: Partial<Common>): FirebaseFirestore.DocumentData {
            return object;
        }
    });