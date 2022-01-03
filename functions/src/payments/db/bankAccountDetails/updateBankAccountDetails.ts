import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { IBankAccountDetailsUpdate } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetailsUpdate';
import { BankAccountDetailsCollection } from './index';


export const updateBankAccountDetails = async (bankAccount: IBankAccountDetailsUpdate, userId: string): Promise<IBankAccountDetailsUpdate> => {
    const bankAccountDoc = {
        ...bankAccount,

        updatedAt: firestore.Timestamp.now()
    };

    try {
        const res = await BankAccountDetailsCollection.where('userId', '==', userId).get();
        await res.docs[0].ref.update(bankAccountDoc);

    } catch (e) {
        throw new CommonError('Could not update bank account details', e)
    }

    return bankAccountDoc;
};
