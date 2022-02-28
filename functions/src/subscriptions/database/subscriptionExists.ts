import { firestore } from 'firebase-admin';

import { ISubscription } from '../../shared/interfaces/ISubscription';
import { ISubscriptionExistsArgs } from '../../shared/interfaces/ISubscriptionExistsArgs';
import { SubscriptionsCollection } from './index';

/**
 * Checks if subscription exists by one of the
 * subscriptions unique properties
 *
 * @param args - Arguments against we will check
 */
export const subscriptionExists = async (args: ISubscriptionExistsArgs): Promise<boolean> => {
  let subscription: firestore.DocumentSnapshot<ISubscription>;

  if (args.id) {
    subscription = (await SubscriptionsCollection.doc(args.id).get()) as firestore.DocumentSnapshot<ISubscription>;
  }

  if (args.proposalId) {
    return !(await SubscriptionsCollection.where('proposalId', '==', args.proposalId).get()).empty;
  }

  if (args.commonId && args.userId) {
    return !(
      await SubscriptionsCollection
        .where('userId', '==', args.userId)
        .where('metadata.common.id', '==', args.commonId)
        .get()
    ).empty;
  }

  return subscription ? subscription.exists : false;
};
