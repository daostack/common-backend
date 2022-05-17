
import { firestore } from 'firebase-admin';
import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS'
import { CommonError } from '../../../util/errors';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../db/sellers';
import { uploadSellerFiles } from '../../../payments/business/payme/payOut/uploadSellerFiles';
import { isSame } from '../../../util/helpers/isSame'


export const updateSeller = async (seller: Partial<ISeller>, userId: string ): Promise<Partial<ISeller>> => {

  const sellerDoc = {
    ...seller,
    updatedAt: firestore.Timestamp.now()
  };
  
  logger.info( 'Updating seller', { updatedSeller: sellerDoc, updatedAt: sellerDoc.updatedAt } );

  let sellerBefore : ISeller, sellerAfter : ISeller, docsSnapBefore: any, docsSnapAfter: any

  try {
    sellerBefore = await sellerDb.get( { userId } );
    await db.collection(COLLECTIONS.Sellers).doc(sellerBefore.id).update(sellerDoc);
    sellerAfter = { ...sellerBefore, ...sellerDoc }
    docsSnapBefore = sellerBefore.bankAccountDetails?.identificationDocs
    docsSnapAfter = sellerAfter.bankAccountDetails?.identificationDocs
    if ( !docsSnapBefore ) docsSnapBefore = {}
    if ( !docsSnapAfter ) docsSnapAfter = {}

  } catch (e) {
    throw new CommonError('Could not update Seller', e)
  }

  if (sellerAfter?.status === 'pending' && !isSame(docsSnapBefore , docsSnapAfter) ) {
    const res = await uploadSellerFiles(sellerAfter);
    if (res.status_code != '0') {
        throw new CommonError('seller was updated, but could not attach uploaded document files to PAYME. error: ' + res.status_error_code + ' ' + res.status_error_details, {});
    }
  }

  return sellerDoc;
};

