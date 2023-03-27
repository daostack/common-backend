import { v4 } from 'uuid';
import { createSubscriptionPayment } from '../handlers/createSubscriptionPayment';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/dbutils/eventDbService';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { TransactionManager } from '../../util/dbutils/TransactionManager';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import { subscriptionDb } from '../db';

dayjs.extend(isSameOrBefore)

/**
 * Charges one subscription (only if the due date is
 * today or in the past) by the subscription id
 *
 * @param subscriptionId - the id of the subscription, that we want to charge
 */
export const chargeSubscriptionById = async (subscriptionId: string, manager: TransactionManager): Promise<void> => {
  await chargeSubscription(
    await subscriptionDb.get(subscriptionId, true)
  , manager);
};

/**
 * Charges one subscription (only if the due date is
 * today or in the past) by the subscription entity
 *
 * @param subscription - the subscription entity
 */
export const chargeSubscription = async (subscription: Subscription, manager: TransactionManager): Promise<void> => {
  // Check if the due date is in the past (only the date and not the time)
  if (!dayjs(subscription.dueDate.toDate()).isSameOrBefore(new Date(), 'day')) {
    logger.error(`Trying to charge subscription ${subscription.id}, but the due date is in the future!`, { subscription });

    return;
  }

  try {
    await createSubscriptionPayment({
      subscriptionId: subscription.id,
      sessionId: v4(),
      contributionSourceType: subscription.contributionSourceType
    }, manager);
  } catch (e) {
    logger.error('Payment for subscription has failed!', {
      subscriptionId: subscription.id
    });

    await createEvent({
      userId: subscription.userId,
      objectId: subscription.id,
      type: EVENT_TYPES.SUBSCRIPTION_PAYMENT_FAILED,
    }, manager);
  }
};
