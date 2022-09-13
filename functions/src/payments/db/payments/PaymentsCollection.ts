import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { Payment } from '../../../shared/interfaces/payments/Payment'; // new generic type


export const PaymentsCollection = db.collection(COLLECTIONS.Payments)
    .withConverter<Payment>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Payment {
            return snapshot.data() as Payment;
        },

        toFirestore(object: Payment | Partial<Payment>): FirebaseFirestore.DocumentData {
            return object;
        }
    });