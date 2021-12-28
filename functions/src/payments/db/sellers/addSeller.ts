
import { firestore } from 'firebase-admin';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';

/**
 * Prepares the passed seller for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 * @param seller - the seller to be saved
 */


// if you're copying existing code please change all names
export const addSeller = async (seller: ISeller, userId: string): Promise<ISeller> => {
  const sellerDoc: ISeller = {
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    ...seller
  };

  await SellersCollection
    .doc(userId)
    .set(sellerDoc);

  return sellerDoc;
};