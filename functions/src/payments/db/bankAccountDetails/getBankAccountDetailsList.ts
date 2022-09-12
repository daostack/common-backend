import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;

import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsCollection } from './BankAccountDetailsCollection';

interface IBankAccountDetailsListOptions {
    userId?: string;
}

export const getBankAccountDetailsList = async (options: IBankAccountDetailsListOptions): Promise<IBankAccountDetails[]> => {
    let bankAccountDetailsQuery: any = BankAccountDetailsCollection;

    if (options.userId) {
        bankAccountDetailsQuery = bankAccountDetailsQuery.where('userId', '==', options.userId);
    }

    return (await bankAccountDetailsQuery.get() as QuerySnapshot<IBankAccountDetails>)
        .docs.map(x => x.data());
};
