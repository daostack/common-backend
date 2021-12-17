import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsCollection } from './index';


export const addBillingDetails = async (billingDetails: IBillingDetails, userId: string): Promise<IBillingDetails> => {
  const billingDetailsDoc: IBillingDetails = {
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    ...billingDetails
  };

  try {
    await BillingDetailsCollection.doc(userId).set(billingDetailsDoc, { merge: false });
  } catch (e) {
    throw new CommonError('Could not add billing details', e);
  }

  return billingDetailsDoc;
};
