import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';


export const SellersCollection = db.collection(COLLECTIONS.Sellers)
    .withConverter<ISeller>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ISeller {
            return snapshot.data() as ISeller;
        },

        toFirestore(object: ISeller | Partial<ISeller>): FirebaseFirestore.DocumentData {
            return object;
        }
    });