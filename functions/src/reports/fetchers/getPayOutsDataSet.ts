import { getUserFullName, sortByCommonNames } from '../helpers';
import { userDb } from '../../users/db'
import { commonsDb } from '../../commons/db';
import { proposalsDb } from '../../proposals/db';
import { sellerDb } from '../../payments/db/sellers';
import { PROPOSAL_TYPES } from '../../shared/enums/PROPOSAL_TYPES';
import { FUNDING_REQUEST_STATE } from '../../shared/enums/FUNDING_REQUEST_STATE';
import { PROPOSAL_FUNDING_STATE } from '../../shared/enums/PROPOSAL_FUNDING_STATE';
import { FUNDING_PROCESS_STAGE } from '../../shared/enums/FUNDING_PROCESS_STAGE';
import { IFundingRequestProposal } from '../../shared/interfaces/proposals/IFundingRequestProposal';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails';

export const getPayOutsDataSet = async () => {
    const fundedProposals = await proposalsDb.getMany({
        type: PROPOSAL_TYPES.FUNDING_REQUEST,
        state: FUNDING_REQUEST_STATE.PASSED,
        fundingState: PROPOSAL_FUNDING_STATE.FUNDED,
        fundingProcessStage: FUNDING_PROCESS_STAGE.COMPLETED,
    });

    if (!fundedProposals.length) return null;

    const paymentsOutData: Array<Record<string, any>> = [];

    await Promise.all(
        fundedProposals.map(
            async (proposal: IFundingRequestProposal) => {
                try {
                    const common = await commonsDb.get(proposal.commonId);
                    const proposer = await userDb.get(proposal.proposerId);
                    const seller = await sellerDb.get({ userId: proposal.proposerId });
                    const bankAccountDetails = await BankAccountDetailsDb.get(seller.userId);

                    paymentsOutData.push(
                        {
                            proposer_name: getUserFullName(proposer),
                            proposer_email: proposer.email,
                            sum_requested: proposal.fundingRequest.amount,
                            sum_transferred: proposal.actualAmountFromInvoices,
                            bank_account_details: bankAccountDetails,
                            proposal_title: (proposal.description as any)?.title || (proposal.description as any)?.description || '',
                            invoices_amount: proposal.payoutDocs.length,
                            invoices_links: JSON.stringify(proposal.payoutDocs.map(doc => doc.downloadURL)),
                            approved_at: proposal.approvalDate,
                            withdrawn_at: proposal.withdrawnAt,
                            trustee_approved_at: proposal.trusteeApprovedAt,
                            common_name: common.name,
                            //FIXME
                            // fees: 10,
                            // fees_currency: 10,
                            // currency: 'ILS',
                        }
                    );
                } catch (err) {
                    logger.error('[getReportByType getPayOutsDataSet]', err);
                    return null;
                }
            }
        )
    );

    return paymentsOutData.sort(sortByCommonNames);
};
