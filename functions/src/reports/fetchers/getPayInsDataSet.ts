import {
    getUserFullName,
    sortByUserNames,
} from '../helpers';

import { PaymentsCollection } from '../../payments/db/payments';
import { UserCollection, userDb } from '../../users/database'
import { commonDb, CommonsCollection } from '../../common/database';
import { subscriptionDb, SubscriptionsCollection } from '../../subscriptions/database';
import { proposalDb, ProposalsCollection } from '../../proposals/database';

export const getPayInsDataSet = async () => {
    const paymentsInData: Array<Record<string, any>> = [];

    await Promise.all(
        (await PaymentsCollection.get()).docs.map(
            async payment => {
                try {
                    const user = await UserCollection.doc(payment.data()?.userId).get()
                    const proposal = (await ProposalsCollection.doc(payment.data()?.proposalId).get()).data();
                    const common = (await CommonsCollection.doc(proposal?.commonId).get()).data();

                    const is_subscription = !payment.data().subscriptionId ? 'NO' : 'YES';
                    const is_active_subscription = !!payment.data()?.subscriptionId
                        ? (((await SubscriptionsCollection.doc(payment.data()?.subscriptionId).get())?.data())?.status === 'Active') ? 'YES' : 'NO'
                        : 'NO';

                    paymentsInData.push(
                        {
                            id: payment.data()?.id,
                            created_at: payment.data()?.createdAt,
                            user_name: getUserFullName(user.data()),
                            email: user.data()?.email || "Not found",
                            sum: payment.data()?.amount?.amount * 0.01,
                            currency: payment.data().amount?.currency,
                            method: payment.data()?.paymentMethod,
                            provider: payment.data()?.source?.provider,
                            status: payment.data()?.status,
                            is_subscription,
                            is_active_subscription,
                            common_name: common?.name || "Not found! (probably deleted)",
                            proposal_name: (proposal as any)?.description?.title,
                            fees: payment.data()?.fees?.amount,
                            fees_currency: payment.data()?.fees?.currency,
                        }
                    );
                } catch (err) {
                    logger.error('[getReportByType getPayInsDataSet]', { err, payment: payment.data() });
                    return null;
                }
            }
        ));

    return paymentsInData.sort(sortByUserNames);
};
