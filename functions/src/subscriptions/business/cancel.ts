import { EVENT_TYPES, SUBSCRIPTION_STATUS } from "../../shared/enums";
import { AnyTransactionOperationConfig, createEvent } from "../../util/db";
import { updateSubscription } from "../db/update";
import { revokeMembership } from "./revokeMembership";
import { Subscription } from "../../shared/interfaces";
import { Timestamp } from "firebase-admin/firestore";

/**
 * Cancel recurring payment so the user is not charged again. Does not revoke memberships!
 *
 * @param subscription
 * @param cancellationReason - whether the user canceled or the payment has failed multiple times
 */
export const cancelSubscription = async (
  subscription: Subscription,
  cancellationReason:
    | SUBSCRIPTION_STATUS.CanceledByPaymentFailure
    | SUBSCRIPTION_STATUS.CanceledByUser,
  dbConfig: AnyTransactionOperationConfig
) => {
  subscription.status = cancellationReason;
  subscription.canceledAt = Timestamp.now();

  await updateSubscription(subscription, undefined, dbConfig);

  let isMembershipRevoked = false;
  // If the subscription is canceled by payment failure we should
  if (cancellationReason === SUBSCRIPTION_STATUS.CanceledByPaymentFailure) {
    await revokeMembership(subscription, dbConfig);
    isMembershipRevoked = true;
  }

  await createEvent(
    {
      userId: subscription.userId,
      objectId: subscription.id,
      type:
        cancellationReason === SUBSCRIPTION_STATUS.CanceledByUser
          ? EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE
          : EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER,
    },
    dbConfig
  );

  return { isMembershipRevoked };
};
