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
                    const common = await commonDb.get(payment.commonId);

                    const is_subscription = !payment.subscriptionId ? 'NO' : 'YES';
                    const is_active_subscription = !!payment.subscriptionId
                                                    ? ((await subscriptionDb.get(payment.subscriptionId))?.status === 'Active') ? 'YES' : 'NO'
                                                    : 'NO';

                    paymentsInData.push(
                        {
                            id: payment.id,
                            created_at: payment.createdAt,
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
                    logger.error('[getReportByType getPayInsDataSet] Smth went wrong: ', err);
                    return null;
                }
            }
    ));

    return paymentsInData.sort(sortByUserNames);
};
