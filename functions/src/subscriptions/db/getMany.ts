import { firestore } from 'firebase-admin';

import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { GetSubscriptionsOptions } from '../../shared/interfaces/subscriptions/GetSubscriptionsOptions';
import { SubscriptionsCollection } from './SubscriptionsCollection';

/**
 * Returns all subscriptions matching the chosen options
 *
 * @param options - The options for filtering the subscriptions
 */
export const getSubscriptions = async (options: GetSubscriptionsOptions): Promise<Subscription[]> => {
  let subscriptionsQuery: firestore.Query<Subscription> = SubscriptionsCollection;

  if (options.userId) {
    subscriptionsQuery = subscriptionsQuery.where('userId', '==', options.userId);
  }

  return (await subscriptionsQuery.get()).docs.map(bankAccount => bankAccount.data());
};
