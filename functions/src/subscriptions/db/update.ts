import { Timestamp } from 'firebase-admin/firestore';

import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { SubscriptionsCollection } from './SubscriptionsCollection';

/**
 * Updates subscription in the firestore using .update()
 *
 * @param subscription - The updated subscription
 * @param subscriptionId - **Optional** - The id of the subscription. If not provided the id from the subscription object will be used
 */
export const updateSubscription = async (subscription: Subscription, subscriptionId?: string): Promise<Subscription> => {
  subscription.updatedAt = Timestamp.now();

  await SubscriptionsCollection
    .doc(subscriptionId || subscription.id)
    .set(subscription, { merge: true });

  return subscription
};