
import { Timestamp } from 'firebase-admin/firestore';
import { ISeller , BaseEntity } from '../../../shared/interfaces';
import { SellersCollection } from './SellersCollection';
import { v4 } from 'uuid'

export const addSeller = async (seller: Omit<ISeller, keyof BaseEntity>): Promise<ISeller> => {
  const sellerDoc: ISeller = {
    id: v4(),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    ...seller
  };

  await SellersCollection
    .doc(sellerDoc.id)
    .set(sellerDoc);

  return sellerDoc
};