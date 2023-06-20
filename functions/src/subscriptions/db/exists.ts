import { ArgumentError } from "../../util/errors";
import { SubscriptionsCollection } from "./SubscriptionsCollection";
interface ISubscriptionExistsArgs {
  id?: string;
  proposalId?: string;
}

/**
 * Checks if subscription exists by one of the
 * subscriptions unique properties
 *
 * @param args - Arguments against we will check
 */
export const subscriptionExists = async (
  args: ISubscriptionExistsArgs
): Promise<boolean> => {
  if (args.id) return (await SubscriptionsCollection.doc(args.id).get()).exists;

  if (args.proposalId) {
    return !(
      await SubscriptionsCollection.where(
        "proposalId",
        "==",
        args.proposalId
      ).get()
    ).empty;
  }

  throw new ArgumentError("subscriptionExists", args);
};
