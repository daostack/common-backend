import {
    getUserFullName,
    sortByUserNames,
} from '../helpers';

import { PaymentsCollection } from '../../payments/db/payments';
import { userDb } from '../../users/database'
import { commonDb, CommonsCollection } from '../../common/database';
import { subscriptionDb } from '../../subscriptions/database';
import { proposalDb } from '../../proposals/database';

export const getPayInsDataSet = async () => {
    const paymentsInData: Array<Record<string, any>> = [];
    
    await Promise.all(
        (await PaymentsCollection.get()).docs.map(
            async payment => {
                try {
                    const user = await userDb.get(payment.data().userId);
                    const proposal = await proposalDb.getProposal(payment.data().proposalId);
                    const common = (await CommonsCollection.doc(proposal.commonId).get()).data();

                    const is_subscription = !payment.data().subscriptionId ? 'NO' : 'YES';
                    const is_active_subscription = !!payment.data().subscriptionId
                                                    ? ((await subscriptionDb.get(payment.data().subscriptionId))?.status === 'Active') ? 'YES' : 'NO'
                                                    : 'NO';

                    paymentsInData.push(
                        {
                            id: payment.data().id,
                            created_at: payment.data().createdAt,
                            user_name: getUserFullName(user),
                            email: user.email,
                            sum: payment.data().amount.amount * 0.01,
                            currency: payment.data().amount?.currency,
                            method: payment.data().paymentMethod,
                            provider: payment.data().source.provider,
                            status: payment.data().status,
                            is_subscription,
                            is_active_subscription,
                            common_name: common.name || "Not found! (probably deleted)",
                            proposal_name: (proposal as any).description.title,
                            fees: payment.data().fees.amount,
                            fees_currency: payment.data().fees.currency,
                        }
                    );
                } catch(err){
                    logger.error('[getReportByType getPayInsDataSet]', err);
                    return null;
                }
            }
    ));

    return paymentsInData.sort(sortByUserNames);
};
