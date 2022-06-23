import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { IBankAccountDetails, IOnlyBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { CommonError } from '../../../util/errors';
import { sellerDb } from '../../db/sellers';
import { uploadSellerFiles } from '../../../payments/business/payme/payOut/uploadSellerFiles';
import { createSeller } from '../../business/payme/payOut/createSeller';
import { SELLER_STATUSES } from '../../../shared/enums/SELLER_STATUSES';

import * as _ from 'lodash';
import { ProposalsCollection } from '../../../proposals/db';
import { FUNDING_PROCESS_STAGE } from '../../../shared/enums/FUNDING_PROCESS_STAGE';
import { createSellerDraft } from '../../business/payme/payOut/createSellerDraft';
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';

export const updateBankAccountDetails = async (details: Partial<IOnlyBankAccountDetails>, userId: string) => {

  let before: IBankAccountDetails, after: IOnlyBankAccountDetails
  try {
    before = await BankAccountDetailsDb.get(userId)
    after = await BankAccountDetailsDb.update(details, userId)
  } catch (e) {
    throw new CommonError('Could not update bank account details', e)
  }

  const pendingForSellerApproval =
    (await ProposalsCollection
      .where("fundingProcessStage", '==', FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL)
      .where("proposerId", '==', userId)
      .get()).docs.length

  let seller = await sellerDb.get({ userId }, false)

  if (!seller) seller = await createSellerDraft(userId)

  if (seller && !seller.paymeSellerId && pendingForSellerApproval) {
    const res = await createSeller(userId)
    if (res.lastError) {
      throw new CommonError(
        'Bank account details added, but could not create seller in payme for this user',
        {
          errorCode: ERROR_CODES.PayMeInvalidBankDetails,
          errorDescription: res.lastError,
          bankAccountDetails: after
        }
      );
    }
  }

  if (after?.identificationDocs &&
    (seller?.status === SELLER_STATUSES.PENDING || seller?.status === SELLER_STATUSES.REJECTED) &&
    !_.isEqual(before.identificationDocs, after.identificationDocs)
  ) {
    const res = await uploadSellerFiles(userId);
    if (res.status_code != '0') {
      throw new CommonError(
        'Bank account details added, but could not attach uploaded document files to PAYME.',
        {
          errorCode: ERROR_CODES.PayMeCannotUploadDocs,
          errorDescription: res.status_error_details,
          bankAccountDetails: after
        }
      );
    }
    logger.notice("docs uploaded succefully to payme", { userId })
  }

  return after

}

