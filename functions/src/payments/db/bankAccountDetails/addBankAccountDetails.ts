import { Timestamp } from 'firebase-admin/firestore';
import { CommonError } from '../../../util/errors';
import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsCollection } from './BankAccountDetailsCollection';


export const addBankAccountDetails = async (bankAccountDetails: IBankAccountDetails): Promise<IBankAccountDetails> => {
  const bankAccountDetailsDoc: IBankAccountDetails = {
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    ...bankAccountDetails
  };

  try {
    await BankAccountDetailsCollection.doc().set(bankAccountDetailsDoc, { merge: false });
  } catch (e) {
    throw new CommonError('Could not add bank account details', e);
  }

  return bankAccountDetailsDoc;
};
