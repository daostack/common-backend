import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { IBankAccountDetailsUpdate } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetailsUpdate';
import { BankAccountDetailsCollection } from './index';


export const updateBankAccountDetails = async (billingDetails: IBankAccountDetailsUpdate, userId: string): Promise<IBankAccountDetailsUpdate> => {
    const billingDetailsDoc = {
        ...billingDetails,

        updatedAt: firestore.Timestamp.now()
    };

    try {
        await BankAccountDetailsCollection.doc(userId).update(billingDetailsDoc);
    } catch (e) {
        throw new CommonError('Could not update bank account details', e)
    }

    return billingDetailsDoc;
};