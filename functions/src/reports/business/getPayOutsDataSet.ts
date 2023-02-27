import { sortByCommonNames } from '../utils/sortByCommonNames';

import { sellerDb } from '../../payments/db/sellers';

import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { genericWhere } from '../../util/dbutils/genericWhere';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { ALLOCATE_FUNDS_TO } from '../../shared/schemas/governance/fundsAllocation';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { RecursivePartialArrayed } from '../../shared/utils/RecursivePartial';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails';
import { CommonError } from '../../util/errors';
import { commonsDb } from '../../commons/db/common';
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

    const paymentsOutData: Array<Record<string, unknown>> = [];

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
                            receiver_name: `${bankAccountDetails.firstName} ${bankAccountDetails.lastName}`,
                            receiver_email: bankAccountDetails.email,
                            sum_requested_amount: proposal.data.args.amount.amount,
                            sum_requested_currency: proposal.data.args.amount.currency,
                            bank_account_details_createdAt: bankAccountDetails.createdAt?.toDate(),
                            bank_account_details_socialId: bankAccountDetails.socialId,
                            bank_account_details_accountNumber: bankAccountDetails.accountNumber,
                            bank_account_details_birthdate: bankAccountDetails.birthdate,
                            bank_account_details_phoneNumber: bankAccountDetails.phoneNumber,
                            bank_account_details_identificationDocs_downloadURLs: bankAccountDetails.identificationDocs,
                            bank_account_details_streetAddress: bankAccountDetails.streetAddress,
                            bank_account_details_streetNumber: bankAccountDetails.streetNumber,
                            bank_account_details_city: bankAccountDetails.city,
                            bank_account_details_country: bankAccountDetails.country,
                            bank_account_details_gender: bankAccountDetails.gender,
                            common_name: common.name,
                            proposal_title: proposal.data.args.title,
                            approved_at: proposal.approvalDate?.toDate(),
                            invoices_amount: proposal.data.legal.totalInvoicesAmount,
                            invoices_links: proposal.data.legal.payoutDocs,
                            withdrawn_at: proposal.data.tracker.withdrawnAt?.toDate(),
                            trustee_approved_at: proposal.data.tracker.trusteeApprovedAt?.toDate(),
                            seller_warningCounter: seller?.warningCounter,
                            seller_userId: seller?.userId,
                            seller_status: seller?.status,
                            seller_createdAt: seller?.createdAt,
                            seller_paymeSellerId: seller?.paymeSellerId,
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
