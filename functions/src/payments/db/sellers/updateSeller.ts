
import { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS'
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../db/sellers';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

export const updateSeller = async (seller: Partial<ISeller>, userId: string, manager?: TransactionManager): Promise<Partial<ISeller>> => {

  const sellerDoc = {
    ...seller,
    updatedAt: Timestamp.now()
  };

  logger.info('Updating seller', { updatedSeller: sellerDoc, updatedAt: sellerDoc.updatedAt });

  const sellerBefore = await sellerDb.get({ userId }, true);

  if (manager) {
    manager.update(db.collection(COLLECTIONS.Sellers).doc(sellerBefore.id), sellerDoc);
  } else {
    await db.collection(COLLECTIONS.Sellers).doc(sellerBefore.id).update(sellerDoc);
  }

  return sellerDoc;
};

