import { firestore } from 'firebase-admin';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';

/**
 * Updates the seller in the backing store
 *
 * @param seller - The updated payment
 * @param options - Options object, modifying the set behaviour
 */
export const updateSeller = async (seller: ISeller): Promise<ISeller> => {
  const sellerDoc = {
    ...seller,

    updatedAt: firestore.Timestamp.now()
  };

  await SellersCollection
      .doc(sellerDoc.id)
      .update(sellerDoc);
  

  logger.info('Updating seller', {
    updatedSeller: sellerDoc,
    updatedAt: sellerDoc.updatedAt,
    //previousUpdateAt: seller.updatedAt
  });

  return sellerDoc;
};