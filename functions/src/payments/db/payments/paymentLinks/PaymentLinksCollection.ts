import { db } from '../../../../util';
import { COLLECTIONS } from '../../../../shared/enums/COLLECTIONS';
import { PaymentLink } from '../../../../shared/interfaces/payments/PaymentLink';


export const PaymentsLinksCollection = db.collection(COLLECTIONS.PaymentLinks)
    .withConverter<PaymentLink>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): PaymentLink {
            return snapshot.data() as PaymentLink;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });
