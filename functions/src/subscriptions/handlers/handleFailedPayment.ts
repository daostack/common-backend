import { revokeMembership } from '../business';
import { updateSubscription } from '../db/update';
import { CommonError } from '../../util/errors';
import { Payment } from '../../shared/interfaces/payments/Payment';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { SUBSCRIPTION_STATUS } from '../../shared/enums/SUBSCRIPTION_STATUS';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

/**
 * Handles update for the subscription document on payment failure
 *
 * @param subscription - The subscription that we want to update
 * @param payment - The failed payment
 *
 * @throws { CommonError } - If the subscription status is not 'Active' or 'PaymentFailed'
 */
export const handleFailedSubscriptionPayment = async (subscription: Subscription, payment: Payment, manager?: TransactionManager) => {
  const failedPayment = {
    paymentStatus: payment.status,
    paymentId: payment.id
  };

  if (subscription.status === 'Active') {
    subscription.status = SUBSCRIPTION_STATUS.PaymentFailed
    subscription.paymentFailures = [failedPayment];
  } else if (subscription.status === 'PaymentFailed') {
    subscription.paymentFailures.push(failedPayment);

    await updateSubscription(subscription, undefined, manager);

    // If there are more than 3 failed payment cancel
    // the subscription (so on the 4th attempt)
    if (subscription.paymentFailures.length > 3) {
      await revokeMembership(subscription, manager);
    }
  } else {
    throw new CommonError(`
      Payment failed for unsupported payment status (${subscription.status}) 
      for subscription with id ${subscription.id}
    `);
  }

  // Update metadata about the subscription
  subscription.charges = (subscription.charges || 0) + 1;

  await Promise.all([updateSubscription(subscription, undefined, manager)]);
};