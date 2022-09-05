import { ArgumentError, NotFoundError } from '../../util/errors';
import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';
import { SubscriptionsCollection } from '.';


async function getSubscription(subscriptionId: string, throws: true): Promise<ISubscription | never>;
async function getSubscription(subscriptionId: string, throws: false): Promise<ISubscription | undefined>;
async function getSubscription(subscriptionId: string, throws: boolean) {
  if (!subscriptionId) throw new ArgumentError('subscriptionId', subscriptionId);

  const subscription = await SubscriptionsCollection
    .doc(subscriptionId)
    .get();

  if (throws === true) {
    if (subscription.exists) return subscription.data() as ISubscription
    else throw new NotFoundError(subscriptionId, 'subscription');
  };

  return subscription?.data();
}

export { getSubscription };