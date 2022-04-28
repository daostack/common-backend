import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';
import { sellerDb } from '../../db/sellers';
import { uploadSellerFiles } from '../../../payments/business/payme/payOut/uploadSellerFiles';

export const updateSeller = async (seller: Partial<ISeller>, userId: string): Promise<Partial<ISeller>> => {
  const sellerDoc = {
    ...seller,
    updatedAt: firestore.Timestamp.now()
  };
  
  logger.info( 'Updating seller', { updatedSeller: sellerDoc, updatedAt: sellerDoc.updatedAt } );

  let sellerBefore : Partial<ISeller>, sellerAfter : Partial<ISeller>, docsSnapBefore : string = '', docsSnapAfter : string = ''

  try {
    sellerBefore = await sellerDb.get( { userId } );
    sellerAfter = await sellerDb.update( sellerDoc, userId );
    if ( sellerBefore.bankAccountDetails?.identificationDocs) docsSnapBefore = JSON.stringify( sortKeys( sellerBefore.bankAccountDetails.identificationDocs ) )
    if ( sellerAfter.bankAccountDetails?.identificationDocs) docsSnapAfter = JSON.stringify( sortKeys( sellerAfter.bankAccountDetails.identificationDocs ) )

  } catch (e) {
    throw new CommonError('Could not update Seller', e)
  }

  if (sellerAfter.status === 'pending' && docsSnapBefore != docsSnapAfter ) {
    const res = await uploadSellerFiles(sellerAfter);
    if (res.status_code != '0') {
        throw new CommonError('seller was updated, but could not attach uploaded document files to PAYME. error: ' + res.status_error_code + ' ' + res.status_error_details, {});
    }
  }

  return sellerDoc;
};

const sortKeys = ( o ) => // returns new recursively sorted keys object
Object.assign({}, ...Object
  .keys(o)   
  .sort()   
  .map(k => ({ [k]: o[k] && typeof o[k] === 'object' ? sortKeys(o[k]) : o[k] }))   
);
