import { Timestamp } from 'firebase-admin/firestore';
import { v4 } from 'uuid';

import { BaseEntity } from '../../shared/interfaces';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { SubscriptionsCollection } from './SubscriptionsCollection';

/**
 * Prepares the passed subscription for saving and saves it. Please note that
 * there is *no* validation being done here
 *
 * @param subscription - the subscription to be saves
 */
export const addSubscription = async (subscription: Omit<Subscription, keyof BaseEntity>): Promise<Subscription> => {
  const subscriptionDoc = {

    id: v4(),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),

    ...subscription,
  };

  await SubscriptionsCollection
    .doc(subscriptionDoc.id)
    .set(subscriptionDoc);

  return subscriptionDoc;
};
