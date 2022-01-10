import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';


export const updateSeller = async (seller: Partial<ISeller>, userId: string): Promise<Partial<ISeller>> => {
  const sellerDoc = {
    ...seller,
    updatedAt: firestore.Timestamp.now()
  };
  
  logger.info('Updating seller', {
    updatedSeller: sellerDoc,
    updatedAt: sellerDoc.updatedAt
  });

  try {
    const res = await SellersCollection.where('userId', '==', userId).get();
    await res.docs[0].ref.update(sellerDoc);

} catch (e) {
    throw new CommonError('Could not update bank account details', e)
}

  return sellerDoc;
};