import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { ISeller } from '../../../shared/interfaces';


export const SellersCollection = db.collection(COLLECTIONS.Sellers)
    .withConverter<ISeller>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ISeller {
            return snapshot.data() as ISeller;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });