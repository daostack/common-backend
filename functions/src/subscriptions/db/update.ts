import { Timestamp } from "firebase-admin/firestore";

import { Subscription } from "../../shared/interfaces";
import { SubscriptionsCollection } from "./SubscriptionsCollection";
import { DbOperationConfig, DbOperationType, setOperation } from "../../util";

/**
 * Updates subscription in the firestore using .update()
 *
 * @param subscription - The updated subscription
 * @param subscriptionId - **Optional** - The id of the subscription. If not provided the id from the subscription object will be used
 */
export const updateSubscription = async (
  subscription: Subscription,
  subscriptionId?: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
): Promise<Subscription> => {
  subscription.updatedAt = Timestamp.now();

  await setOperation(
    dbConfig,
    SubscriptionsCollection.doc(subscriptionId || subscription.id),
    subscription,
    { merge: true }
  );

  return subscription;
};
