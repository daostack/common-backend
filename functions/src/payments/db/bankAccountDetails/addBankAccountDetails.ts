import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsCollection } from './index';


export const addBankAccountDetails = async (billingDetails: IBankAccountDetails, userId: string): Promise<IBankAccountDetails> => {
  const billingDetailsDoc: IBankAccountDetails = {
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    ...billingDetails
  };

  try {
    await BankAccountDetailsCollection.doc(userId).set(billingDetailsDoc, { merge: false });
  } catch (e) {
    throw new CommonError('Could not add bank account details', e);
  }

  return billingDetailsDoc;
};
