
import { firestore } from 'firebase-admin';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';
import { v4 } from 'uuid'
import { BaseEntity } from 'functions/src/shared/types/BaseEntity';

/**
 * Prepares the passed seller for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 * @param seller - the seller to be saved
 */

// if you're copying existing code please change all names
export const addSeller = async (seller: Omit<ISeller,BaseEntity> ): Promise<ISeller> => {
  const sellerDoc: ISeller = {
    id: v4(),
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    ...seller
  };

  await SellersCollection
    .doc(sellerDoc.id)
    .set(sellerDoc);

  return sellerDoc
};