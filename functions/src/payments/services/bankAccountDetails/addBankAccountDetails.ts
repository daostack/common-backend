import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { ProposalsCollection } from '../../../proposals/db';
import { FUNDING_PROCESS_STAGE } from '../../../shared/enums/FUNDING_PROCESS_STAGE';
import { sellerDb } from '../../db/sellers';
import { createSellerDraft } from '../../business/payme/payOut/createSellerDraft';
import { createSeller } from '../../business/payme/payOut/createSeller';
import { CommonError } from '../../../util/errors';

export const addBankAccountDetails = async (details: IBankAccountDetails): Promise<IBankAccountDetails> => {

  const userId = details.userId

  const already = await BankAccountDetailsDb.get( userId )
  if ( already ) {
    throw new CommonError('User alreay has bank account details', { already } );
  }

  const bankAccountDetails = await BankAccountDetailsDb.add(details);

  let seller = await sellerDb.get( { userId }, false )
  if (!seller) seller = await createSellerDraft( userId )

  const pendingForSellerApproval =
    (await ProposalsCollection
      .where("fundingProcessStage", '==', FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL)
      .where("proposerId", '==', userId)
      .get()).docs.length

  if ( !seller?.paymeSellerId && pendingForSellerApproval ) {
    const res = await createSeller( userId )
    if (res.lastError) {
      throw new CommonError('Bank account details added, but could not create seller in payme for this user - error: ' + res.lastError, { bankAccountDetails, seller, paymeResponse: res } );
    }
  }

  return bankAccountDetails

}