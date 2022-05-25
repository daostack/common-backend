import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { IBankAccountDetails, IOnlyBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { CommonError } from '../../../util/errors';
import { sellerDb } from '../../db/sellers';
import { uploadSellerFiles } from '../../../payments/business/payme/payOut/uploadSellerFiles';
import * as _ from 'lodash';

export const updateBankAccountDetails = async (details: Partial<IOnlyBankAccountDetails>, userId: string): Promise<Partial<IOnlyBankAccountDetails>> => {

    let before : IBankAccountDetails, after : IOnlyBankAccountDetails
    try {
      before = await BankAccountDetailsDb.get( userId );
      after = await BankAccountDetailsDb.update(details, userId)
    } catch (e) {
      throw new CommonError('Could not update bank account details', e)
    }
  
    const seller = await sellerDb.get( { userId } )

    if ( before && after && seller?.status === 'pending' && !_.isEqual( before.identificationDocs, after.identificationDocs ) ) {
      const res = await uploadSellerFiles( seller );
      if (res.status_code != '0') {
          throw new CommonError('seller was updated, but could not attach uploaded document files to PAYME. error: ' + res.status_error_code + ' ' + res.status_error_details, {});
      }
    }

    return after

}

