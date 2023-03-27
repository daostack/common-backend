import { Query } from 'firebase-admin/firestore';

import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { GetSubscriptionsOptions } from '../../shared/interfaces/subscriptions/GetSubscriptionsOptions';
import { SubscriptionsCollection } from './SubscriptionsCollection';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

/**
 * Returns all subscriptions matching the chosen options
 *
 * @param options - The options for filtering the subscriptions
 */
export const getSubscriptions = async (options: GetSubscriptionsOptions, manager?: TransactionManager): Promise<Subscription[]> => {
  let subscriptionsQuery: Query<Subscription> = SubscriptionsCollection;

  if (options.userId) {
    subscriptionsQuery = subscriptionsQuery.where('userId', '==', options.userId);
  }

  return manager ? 
    (await manager.query(subscriptionsQuery)).docs.map(bankAccount => bankAccount.data()) : 
    (await subscriptionsQuery.get()).docs.map(bankAccount => bankAccount.data());
};
