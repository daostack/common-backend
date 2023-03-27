import { ArgumentError, NotFoundError } from '../../util/errors';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { SubscriptionsCollection } from './SubscriptionsCollection';
import { TransactionManager } from '../../util/dbutils/TransactionManager';


async function getSubscription(subscriptionId: string, throws: true, manager?: TransactionManager): Promise<Subscription | never>;
async function getSubscription(subscriptionId: string, throws: false, manager?: TransactionManager): Promise<Subscription | undefined>;
async function getSubscription(subscriptionId: string, throws: boolean, manager?: TransactionManager) {
  if (!subscriptionId) throw new ArgumentError('subscriptionId', subscriptionId);

  const subscription = manager ? 
    await manager.get(SubscriptionsCollection.doc(subscriptionId)) : 
    await SubscriptionsCollection.doc(subscriptionId).get();

  if (throws === true) {
    if (subscription.exists) return subscription.data() as Subscription
    else throw new NotFoundError(subscriptionId, 'subscription');
  };

  return subscription?.data();
}

export { getSubscription };