
import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';

/**
 * Prepares the passed seller for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 * @param seller - the seller to be saved
 */

export const addSeller = async (payment: ISeller): Promise<ISeller> => {
  const paymentDoc: ISeller = {
    //createdAt: firestore.Timestamp.now(),
    //updatedAt: firestore.Timestamp.now(),
    ...payment
  };

  if (process.env.NODE_ENV === 'test') {
    paymentDoc['testCreated'] = true;
  }

  await SellersCollection
    .doc(paymentDoc.id)
    .set(paymentDoc);

  return paymentDoc;
};