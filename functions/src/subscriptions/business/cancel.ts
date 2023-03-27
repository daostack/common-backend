import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/dbutils/eventDbService';
import { updateSubscription } from '../db/update';
import { revokeMembership } from './revokeMembership';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { Timestamp } from 'firebase-admin/firestore';
import { SUBSCRIPTION_STATUS } from '../../shared/enums/SUBSCRIPTION_STATUS';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

/**
 * Cancel recurring payment so the user is not charged again. Does not revoke memberships!
 *
 * @param subscription
 * @param cancellationReason - whether the user canceled or the payment has failed multiple times
 */
export const cancelSubscription = async (
  subscription: Subscription,
  cancellationReason: SUBSCRIPTION_STATUS.CanceledByPaymentFailure |
    SUBSCRIPTION_STATUS.CanceledByUser,
  manager?: TransactionManager
): Promise<void> => {
  subscription.status = cancellationReason;
  subscription.canceledAt = Timestamp.now();

  await updateSubscription(subscription, subscription.id, manager);

  // If the subscription is canceled by payment failure we should
  if (cancellationReason === SUBSCRIPTION_STATUS.CanceledByPaymentFailure) {
    await revokeMembership(subscription, manager);
  }

  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: cancellationReason === SUBSCRIPTION_STATUS.CanceledByUser
      ? EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE
      : EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER
  }, manager);
};
