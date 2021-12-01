import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';
import { updateSubscription } from '../database/updateSubscription';
import { revokeMembership } from './revokeMembership';
import { ISubscription } from '../../shared/interfaces/ISubscription';

export enum CancellationReason {
  CanceledByUser = 'CanceledByUser',
  CanceledByPaymentFailure = 'CanceledByPaymentFailure'
}


/**
 * Cancel recurring payment so the user is not charged again. Does not revoke memberships!
 *
 * @param subscription
 * @param cancellationReason - whether the user canceled or the payment has failed multiple times
 */
export const cancelSubscription = async (subscription: ISubscription, cancellationReason: CancellationReason): Promise<void> => {
  subscription.status = cancellationReason;

  await updateSubscription(subscription);

  // If the subscription is canceled by payment failure we shoukd
  if (cancellationReason === CancellationReason.CanceledByPaymentFailure) {
    await revokeMembership(subscription);
  }

  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: cancellationReason === CancellationReason.CanceledByPaymentFailure
      ? EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE
      : EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER
  });
};