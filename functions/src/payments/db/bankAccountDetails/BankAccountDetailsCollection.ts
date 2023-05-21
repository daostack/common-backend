import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { IBankAccountDetails } from '../../../shared/interfaces';


export const BankAccountDetailsCollection = db.collection(COLLECTIONS.bankAccountDetails)
    .withConverter<IBankAccountDetails>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IBankAccountDetails {
            return snapshot.data() as IBankAccountDetails;
        },

        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });
