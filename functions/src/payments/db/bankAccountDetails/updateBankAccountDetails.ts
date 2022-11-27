import { Timestamp } from 'firebase-admin/firestore';
import { CommonError } from '../../../util/errors';
import { IOnlyBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails'
import { BankAccountDetailsCollection } from './BankAccountDetailsCollection';

export const updateBankAccountDetails = async (bankAccount: Partial<IOnlyBankAccountDetails>, userId: string): Promise<Partial<IOnlyBankAccountDetails>> => {
    const bankAccountDoc = {
        ...bankAccount,

        updatedAt: Timestamp.now()
    };

    try {
        const res = await BankAccountDetailsCollection.where('userId', '==', userId).get();
        await res.docs[0].ref.update(bankAccountDoc);

    } catch (e) {
        throw new CommonError('Could not update bank account details', e)
    }

    return bankAccountDoc;
};
