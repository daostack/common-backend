
import { firestore } from 'firebase-admin';
import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsCollection } from './index';

/**
 * since every user will have unique billing details, we'll use that id as the doc id for efficient query
 */
export const addBillingDetails = async (billingDetails: IBillingDetails): Promise<IBillingDetails> => {
  const billingDetailsDoc: IBillingDetails = {
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    ...billingDetails
  };

  await BillingDetailsCollection.doc(billingDetailsDoc.userId).set(billingDetailsDoc, { merge: false });

  return billingDetailsDoc;
};