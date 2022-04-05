import { firestore } from 'firebase-admin';

import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';

const db = firestore();

/**
 * Updates subscription in the firestore using .update()
 *
 * @param subscription - The updated subscription
 * @param subscriptionId - **Optional** - The id of the subscription. If not provided the id from the subscription object will be used
 */
export const updateSubscription = async (subscription: ISubscription, subscriptionId?: string): Promise<ISubscription> => {
  subscription.updatedAt = firestore.Timestamp.now();

  await db.collection(COLLECTIONS.Subscriptions)
    .doc(subscriptionId || subscription.id)
    .update(subscription);

  return subscription
};