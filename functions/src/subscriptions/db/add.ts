import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';

import { BaseEntity } from '../../shared/interfaces';
import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';
import { SubscriptionsCollection } from './index';

/**
 * Prepares the passed subscription for saving and saves it. Please note that
 * there is *no* validation being done here
 *
 * @param subscription - the subscription to be saves
 */
export const addSubscription = async (subscription: Omit<ISubscription, keyof BaseEntity>): Promise<ISubscription> => {
  const subscriptionDoc = {
    id: v4(),

    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),

    charges: 0,

    ...(subscription),
  };

  await SubscriptionsCollection
    .doc(subscriptionDoc.id)
    .set(subscriptionDoc);

  return subscriptionDoc;
};
