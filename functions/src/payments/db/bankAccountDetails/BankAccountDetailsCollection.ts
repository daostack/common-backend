import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';


export const BankAccountDetailsCollection = db.collection(COLLECTIONS.bankAccountDetails)
    .withConverter<IBankAccountDetails>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IBankAccountDetails {
            return snapshot.data() as IBankAccountDetails;
        },

        toFirestore(object: Partial<IBankAccountDetails>): FirebaseFirestore.DocumentData {
            return object;
        }
    });
