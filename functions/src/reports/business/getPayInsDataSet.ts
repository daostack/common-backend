import { getUserFullName } from '../utils/getUserFullName';
import { sortByUserNames } from '../utils/sortByUserNames';

import { PaymentsCollection } from '../../payments/db/payments/PaymentsCollection';
import { proposalsDb } from '../../proposals/db/proposals';
import { userDb } from '../../users/db';
import { subscriptionDb } from '../../subscriptions/db';
import { commonsDb } from '../../commons/db/common';
import { CommonError } from '../../util/errors';

export const getPayInsDataSet = async () => {
    const paymentsInData: Array<Record<string, any>> = [];

    await Promise.all(
        (await PaymentsCollection.get()).docs.map(
            async payment => {
                try {
                    const paymentData = payment.data()

                    const user = await userDb.get(paymentData.userId, true);
                    const common = await commonsDb.get(paymentData.commonId, true)

                    const is_subscription = !paymentData.subscriptionId ? 'NO' : 'YES';
                    const is_active_subscription = paymentData?.subscriptionId
                        ? ((await subscriptionDb.get(paymentData.subscriptionId, true))?.status === 'Active') ? 'YES' : 'NO'
                        : 'NO';

                    paymentsInData.push(
                        {
                            id: paymentData.id,
                            created_at: paymentData.createdAt,
                            user_name: getUserFullName(user),
                            email: user.email,
                            sum: paymentData.price.amount * 0.01,
                            currency: paymentData.price?.currency,
                            method: paymentData.paymentMethod,
                            provider: paymentData.source.provider,
                            status: paymentData.status,
                            is_subscription,
                            is_active_subscription,
                            common_name: common.name || "Not found! (probably deleted)",
                            proposal_name: paymentData?.proposalId ? (await proposalsDb.get(paymentData.proposalId, true)).data.args.title : 'Not a proposal payment',
                            fees: paymentData.fees.amount,
                            fees_currency: paymentData.fees.currency,
                        }
                    );
                } catch (err) {
                    logger.error('[getReportByType getPayInsDataSet]', { err, payment });
                    throw new CommonError("could not generate reports")
                }
            }
        ));

    return paymentsInData.sort(sortByUserNames);
};
