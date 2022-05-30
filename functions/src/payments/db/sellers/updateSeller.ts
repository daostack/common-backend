
import { firestore } from 'firebase-admin';
import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS'
import { CommonError } from '../../../util/errors';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../db/sellers';

export const updateSeller = async (seller: Partial<ISeller>, userId: string ): Promise<Partial<ISeller>> => {

  const sellerDoc = {
    ...seller,
    updatedAt: firestore.Timestamp.now()
  };
  
  logger.info( 'Updating seller', { updatedSeller: sellerDoc, updatedAt: sellerDoc.updatedAt } );

  const sellerBefore = await sellerDb.get( { userId } );
  if ( !sellerBefore ) throw new CommonError( 'Could not find seller to update', { userId, sellerDoc } );

  await db.collection( COLLECTIONS.Sellers ).doc( sellerBefore.id ).update( sellerDoc );

  return sellerDoc;
};

