import { firestore } from "firebase-admin";

import { ISubscription } from "../../shared/interfaces/ISubscription";
import { IGetSubscriptionsOptions } from "../../shared/interfaces/IGetSubscriptionsOptions";
import { SubscriptionsCollection } from "./index";

/**
 * Returns all subscriptions matching the chosen options
 *
 * @param options - The options for filtering the subscriptions
 */
export const getSubscriptions = async (
  options: IGetSubscriptionsOptions
): Promise<ISubscription[]> => {
  let subscriptionsQuery: firestore.Query<ISubscription> =
    SubscriptionsCollection;

  if (options.userId) {
    subscriptionsQuery = subscriptionsQuery.where(
      "userId",
      "==",
      options.userId
    );
  }

  return (await subscriptionsQuery.get()).docs.map((bankAccount) =>
    bankAccount.data()
  );
};
