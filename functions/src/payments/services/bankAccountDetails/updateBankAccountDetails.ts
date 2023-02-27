import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { IBankAccountDetails, IOnlyBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { CommonError } from '../../../util/errors';
import { sellerDb } from '../../db/sellers';
import { uploadSellerFiles } from '../../../payments/business/payme/payOut/uploadSellerFiles';
import { createSeller } from '../../business/payme/payOut/createSeller';
import { SELLER_STATUSES } from '../../../shared/enums/SELLER_STATUSES';

import * as _ from 'lodash';
import { ProposalsCollection } from '../../../proposals/db/proposals/ProposalsCollection';
import { createSellerDraft } from '../../business/payme/payOut/createSellerDraft';
import { FUNDING_ALLOCATION_STATUS } from '../../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { genericWhere } from '../../../util/dbutils/genericWhere';
import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { FundsAllocation } from '../../../shared/interfaces/governance/proposals/FundsAllocation';
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';

export const updateBankAccountDetails = async (details: Partial<IOnlyBankAccountDetails>, userId: string) => {

  let before: IBankAccountDetails, after
  try {
    before = await BankAccountDetailsDb.get(userId)
    after = await BankAccountDetailsDb.update(details, userId)
  } catch (e) {
    throw new CommonError('Could not update bank account details', e)
  }

  const pendingForSellerApproval = (await genericWhere<Proposal>(ProposalsCollection, {
    data: {
      args: {
        proposerId: userId
      },
      tracker: {
        status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL
      }
    }
  }) as FundsAllocation[])
    .concat(await genericWhere<Proposal>(ProposalsCollection, {
      data: {
        args: {
          proposerId: userId
        },
        tracker: {
          status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL
        }
      }
    }) as FundsAllocation[]).length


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

