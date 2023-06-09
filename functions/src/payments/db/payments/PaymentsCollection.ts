import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { Payment } from '../../../shared/interfaces'; // new generic type


export const PaymentsCollection = db.collection(COLLECTIONS.Payments)
    .withConverter<Payment>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Payment {
            return snapshot.data() as Payment;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });