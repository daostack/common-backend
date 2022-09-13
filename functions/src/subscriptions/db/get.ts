import { ArgumentError, NotFoundError } from '../../util/errors';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { SubscriptionsCollection } from './SubscriptionsCollection';


async function getSubscription(subscriptionId: string, throws: true): Promise<Subscription | never>;
async function getSubscription(subscriptionId: string, throws: false): Promise<Subscription | undefined>;
async function getSubscription(subscriptionId: string, throws: boolean) {
  if (!subscriptionId) throw new ArgumentError('subscriptionId', subscriptionId);

  const subscription = await SubscriptionsCollection
    .doc(subscriptionId)
    .get();

  if (throws === true) {
    if (subscription.exists) return subscription.data() as Subscription
    else throw new NotFoundError(subscriptionId, 'subscription');
  };

  return subscription?.data();
}

export { getSubscription };