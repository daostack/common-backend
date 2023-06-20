import {
  IBankAccountDetails,
  FundsAllocation,
  Proposal,
} from "../../../shared/interfaces";
import { BankAccountDetailsDb } from "../../db/bankAccountDetails";
import { ProposalsCollection } from "../../../proposals/db/proposals/ProposalsCollection";
import { sellerDb } from "../../db/sellers";
import { createSellerDraft } from "../../business/payme/payOut/createSellerDraft";
import { createSeller } from "../../business/payme/payOut/createSeller";
import { CommonError } from "../../../util/errors";
import {
  SELLER_STATUSES,
  FUNDING_ALLOCATION_STATUS,
  ERROR_CODES,
} from "../../../shared/enums";
import { uploadSellerFiles } from "../../../payments/business/payme/payOut/uploadSellerFiles";
import { genericWhere } from "../../../util/db";

export const addBankAccountDetails = async (
  details: IBankAccountDetails
): Promise<IBankAccountDetails> => {
  const userId = details.userId;

  const already = await BankAccountDetailsDb.get(userId);
  if (already) {
    throw new CommonError("User alreay has bank account details", { already });
  }

  const bankAccountDetails = await BankAccountDetailsDb.add(details);

  let seller = await sellerDb.get({ userId }, false);
  if (!seller) seller = await createSellerDraft(userId);

  const pendingForSellerApproval = (
    (await genericWhere<Proposal>(ProposalsCollection, {
      data: {
        args: {
          proposerId: userId,
        },
        tracker: {
          status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL,
        },
      },
    })) as FundsAllocation[]
  ).concat(
    (await genericWhere<Proposal>(ProposalsCollection, {
      data: {
        args: {
          otherMemberId: userId,
        },
        tracker: {
          status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL,
        },
      },
    })) as FundsAllocation[]
  ).length;

  if (!seller.paymeSellerId && pendingForSellerApproval) {
    const res = await createSeller(userId);
    if (res.lastError) {
      throw new CommonError(
        "Bank account details added, but could not create seller in payme for this user",
        {
          errorCode: ERROR_CODES.PayMeInvalidBankDetails,
          errorDescription: res.lastError,
          bankAccountDetails: details,
        }
      );
    }
  } else if (
    seller.paymeSellerId &&
    details?.identificationDocs?.length > 0 &&
    (seller.status === SELLER_STATUSES.PENDING ||
      seller.status === SELLER_STATUSES.REJECTED)
  ) {
    const res = await uploadSellerFiles(userId);
    if (res.status_code != "0") {
      throw new CommonError(
        "Bank account details added, but could not attach uploaded document files to PAYME.",
        {
          errorCode: ERROR_CODES.PayMeCannotUploadDocs,
          errorDescription: res.status_error_details,
          bankAccountDetails: details,
        }
      );
    }
    logger.notice("docs uploaded succefully to payme", { userId });
  }

  return bankAccountDetails;
};
