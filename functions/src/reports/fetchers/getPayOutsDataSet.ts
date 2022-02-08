import {
    getUserFullName,
    sortByCommonNames,
} from '../helpers';

import { userDb } from '../../users/database'
import { commonDb } from '../../common/database';
import { sellerDb } from '../../payments/db/sellers';
import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';

export const getPayOutsDataSet = async () => {
    const fundedProposals = (await db.collection(COLLECTIONS.Proposals) //proposalsDb.getMany
                    .where('type', '==', 'fundingRequest')
                    .where('state', '==', 'passed')
                    .where('fundingState', '==', 'funded') //?
                    .where('fundingProcessStage', '==', 'completed') //?
                    .get()
    ).docs.map((doc) => doc.data());

    if(!fundedProposals.length) return null;

    const paymentsOutData: Array<Record<string, any>> = [];

    await Promise.all(
        fundedProposals.map(
            async proposal => {
                try {
                    const common = await commonDb.get(proposal.commonId);
                    const proposer = await userDb.get(proposal.proposerId);
                    const seller = await sellerDb.get({userId: proposal.proposerId});

                    if(!common || !proposer) return;

                    paymentsOutData.push(
                        {
                            proposer_name: getUserFullName(proposer),
                            proposer_email: proposer.email,
                            sum_requested: proposal.fundingRequest.amount,
                            sum_transferred: proposal.actualAmountFromInvoices,
                            currency: 'ILS',
                            bank_account_details: seller.bankAccountDetails, //
                            proposal_title: proposal.description?.title || proposal.description?.description || '',
                            invoices_amount: proposal.payoutDocs.length,
                            invoices_links: proposal.payoutDocs.map((doc: Record<string, any>) => doc.downloadURL),
                            approved_at: proposal.approvalDate,
                            withdrawn_at: proposal.withdrawnAt,//
                            trustee_approved_at: proposal.trusteeApprovedAt,//
                            common_name: common.name,
                            fees: 10, //?
                            fees_currency: 10, //?
                        }
                    );
                } catch(err) {
                    logger.error('[reportsService getPayOuts] Smth went wrong: ', err);
                    throw err;
                }
            }
        )
    );

    return paymentsOutData.sort(sortByCommonNames);
};
