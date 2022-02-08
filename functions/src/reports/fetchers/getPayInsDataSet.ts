import {
    getUserFullName,
    sortByUserNames,
} from '../helpers';

import { paymentDb } from '../../payments/db/payments';
import { userDb } from '../../users/database'
import { commonDb } from '../../common/database';
import { subscriptionDb } from '../../subscriptions/database';

export const getPayInsDataSet = async () => {
    const paymentsInData: Array<Record<string, any>> = [];

    await Promise.all(
        (await paymentDb.getMany({})).map(
            async payment => {
                try {
                    const user = await userDb.get(payment.userId);

                    if (!user) return;//throw new Error(`Payment's user wasn't found (payment ID: ${payment.id}, user ID: ${payment.userId})`);

                    const common = await commonDb.get(payment.commonId);

                    if (!common) return;//throw new Error(`Payment's common wasn't found (payment ID: ${payment.id}, common ID: ${payment.commonId})`);

                    const is_subscription = !payment.subscriptionId ? 'NO' : 'YES';
                    const is_active_subscription = is_subscription
                                                    ? ((await subscriptionDb.get(payment.subscriptionId))?.status === 'Active') ? 'YES' : 'NO'
                                                    : 'NO';

                    paymentsInData.push(
                        {
                            id: payment.id,
                            created_at: new Date(payment.createdAt.toDate()).toLocaleString(),
                            user_name: getUserFullName(user),
                            email: user.email,
                            sum: payment.amount.amount * 0.01,
                            currency: payment.amount?.currency,
                            method: payment.paymentMethod,
                            provider: payment.source.provider,
                            status: payment.status,
                            is_subscription,
                            is_active_subscription,
                            common_name: common.name,
                            fees: payment.fees.amount,
                            fees_currency: payment.fees.currency,
                        }
                    );
                } catch(err){
                    logger.error('[reportsService getPayIns] Smth went wrong: ', err);
                    throw err;
                }
            }
    ));

    return paymentsInData.sort(sortByUserNames);
};
