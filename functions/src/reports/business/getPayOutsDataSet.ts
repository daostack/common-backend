import { getUserFullName } from '../utils/getUserFullName';
import { sortByCommonNames } from '../utils/sortByCommonNames';

import { sellerDb } from '../../payments/db/sellers';

import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { genericWhere } from '../../util/db/genericWhere';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { ALLOCATE_FUNDS_TO } from '../../shared/schemas/governance/fundsAllocation';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { RecursivePartialArrayed } from '../../shared/utils/RecursivePartial';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails';
import { CommonError } from '../../util/errors';
import { commonsDb } from '../../commons/db';
import { userDb } from '../../users/db';

export const getPayOutsDataSet = async () => {

    // Only proposals that were funded by bank account withdrawals
    const fundsAllocationProposals = await genericWhere(ProposalsCollection, {
        type: PROPOSALS.FUNDS_ALLOCATION,
        data: {
            args: {
                to: [ALLOCATE_FUNDS_TO.otherMember, ALLOCATE_FUNDS_TO.proposer],
            }
        }
    } as unknown as RecursivePartialArrayed<FundsAllocation>) as FundsAllocation[]

    if (!fundsAllocationProposals.length) return [{}];

    const paymentsOutData: Array<Record<string, any>> = [];

    await Promise.all(
        fundsAllocationProposals.map(
            async (proposal) => {

                try {

                    const common = await commonsDb.get(proposal.data.args.commonId, true);

                    const reciver = proposal.data.args.to === ALLOCATE_FUNDS_TO.proposer ?
                        await userDb.get(proposal.data.args.proposerId, true) :
                        await userDb.get(proposal.data.args.otherMemberId as string, true);

                    const seller =
                        await sellerDb.get({
                            userId:
                                proposal.data.args.to === ALLOCATE_FUNDS_TO.proposer ?
                                    proposal.data.args.proposerId :
                                    proposal.data.args.otherMemberId
                        }, false);

                    const bankAccountDetails = await BankAccountDetailsDb.get(reciver.uid)



                    if (proposal.state === PROPOSAL_STATE.COMPLETED) paymentsOutData.push(
                        {
                            proposal_state: proposal.state,
                            reciver_name: getUserFullName(reciver),
                            reciver_email: reciver.email,
                            sum_requested: proposal.data.args.amount,
                            sum_transferred: proposal.data.legal.totalInvoicesAmount,
                            bank_account_details: bankAccountDetails,
                            proposal_title: proposal.data.args.title,
                            invoices_amount: proposal.data.legal.payoutDocs.length,
                            invoices_links: JSON.stringify(proposal.data.legal.payoutDocs.map(doc => doc.downloadURL)),
                            approved_at: proposal.approvalDate,
                            withdrawn_at: proposal.data.tracker.withdrawnAt,
                            trustee_approved_at: proposal.data.tracker.trusteeApprovedAt,
                            common_name: common.name,
                            currency: 'ILS',
                            seller
                        }
                    );
                } catch (err) {
                    logger.error('[getReportByType getPayOutsDataSet]', err);
                    throw new CommonError("An error occured in payouts report", { proposal })
                }
            }
        )
    );

    return paymentsOutData.sort(sortByCommonNames);
};
