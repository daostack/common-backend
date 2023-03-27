import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/dbutils/eventDbService';
import { updateSubscription } from '../db/update';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';

/**
 * Update subscription
 *
 * @param subscription
 */

export const updateSubscriptionBusiness = async (subscription: Subscription): Promise<Subscription> => {

  let updatedSubscription = await updateSubscription(subscription);

  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: EVENT_TYPES.SUBSCRIPTION_UPDATED
  });
  return updatedSubscription

};
