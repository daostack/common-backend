import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { CANCELLATION_REASON } from '../../shared/enums/CANCELLATION_REASON';
import { createEvent } from '../../util/db/eventDbService';
import { updateSubscription } from '../db/update';
import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';
import { firestore } from 'firebase-admin';

/**
 * Cancel recurring payment so the user is not charged again.
 *
 * @param subscription
 * @param cancellationReason - whether the user canceled or the payment has failed multiple times
 */
export const cancelSubscription = async (subscription: ISubscription, cancellationReason: CANCELLATION_REASON): Promise<void> => {
  subscription.status = cancellationReason;
  subscription.canceledAt = firestore.Timestamp.now();

  await updateSubscription(subscription);

  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: cancellationReason === CANCELLATION_REASON.CanceledByPaymentFailure
      ? EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE
      : EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER
  });
};
