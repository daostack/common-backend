import { Timestamp } from 'firebase-admin/firestore';

import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { subscriptionDb } from '../db';

import { addMonth } from '../../util';
import { createEvent } from '../../util/dbutils/eventDbService';
import { ArgumentError, CommonError } from '../../util/errors';
import { Payment } from '../../shared/interfaces/payments/Payment';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { addBalance } from '../../commons/business/balance/addBalance';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(isSameOrBefore)

/**
 * Clears the state of the subscription and updates the due date on payment success
 *
 * @param subscription - The subscription to update
 * @param payment - The successful payment
 *
 * @throws { CommonError } - If there is no subscription passed (or is null/undefined)
 * @throws { CommonError } - If the due date for the subscription is in the future
 */
export const handleSuccessfulSubscriptionPayment = async (subscription: Subscription, payment: Payment, manager: TransactionManager): Promise<void> => {
  if (!subscription) {
    throw new CommonError(`
      Cannot handle successful payment without providing subscription object!
    `);
  }

  if (!payment) {
    throw new ArgumentError(`
      Cannot handle successful payment for subscription without the subscription
    `);
  }

  // Check if the payment has really succeeded
  if (payment.status !== PAYMENT_STATUSES.CONFIRMED) {
    throw new CommonError('Cannot handle successful payment for payment that is not actually successful', {
      subscription,
      payment
    });
  }

  await createEvent({
    type: EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED,
    objectId: payment.id,
    userId: payment.userId
  }, manager);

  // Update the date only if it is in the past (it should always be!)
  if (dayjs(subscription.dueDate.toDate()).isSameOrBefore(new Date(), 'day')) {
    subscription.dueDate = Timestamp.fromDate(addMonth(subscription.dueDate));
  } else {
    logger.error(
      `Trying to update due date that is in the future 
      for subscription with id (${subscription.id})! 
    `, {
      subscription
    });
  }

  // Update metadata about the subscription
  subscription.charges = (subscription.charges || 0) + 1;
  subscription.lastChargedAt = Timestamp.now();
  subscription.paymentFailures = [];

  // Update the commons balance
  await addBalance({ commonId: subscription.commonId, amount: subscription.price }, manager);

  await subscriptionDb.update(subscription)
};