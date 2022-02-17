import { proposalDb } from "../../proposals/database";
import { revokeMembership } from "../../subscriptions/business";
import { updateSubscription } from "../../subscriptions/database/updateSubscription";
import { CommonError } from "../../util/errors";
import { IPayment } from "../../shared/interfaces/payments/IPayment";
import { ISubscription } from "../../shared/interfaces/ISubscription";
import { PAYMENT_STATUSES } from "../../shared/enums/PAYMENT_STATUSES";

/**
 * Handles update for the subscription document on payment failure
 *
 * @param subscription - The subscription that we want to update
 * @param payment - The failed payment
 *
 * @throws { CommonError } - If the subscription status is not 'Active' or 'PaymentFailed'
 */
export const handleFailedSubscriptionPayment = async (
  subscription: ISubscription,
  payment: IPayment
): Promise<void> => {
  const failedPayment = {
    paymentStatus: payment.status,
    paymentId: payment.id,
  };

  if (subscription.status === "Active") {
    subscription.status = "PaymentFailed";
    subscription.paymentFailures = [failedPayment];
  } else if (subscription.status === "PaymentFailed") {
    subscription.paymentFailures.push(failedPayment);

    await updateSubscription(subscription);

    // If there are more than 3 failed payment cancel
    // the subscription (so on the 4th attempt)
    if (subscription.paymentFailures.length > 3) {
      await revokeMembership(subscription);
    }
  } else {
    throw new CommonError(`
      Payment failed for unsupported payment status (${subscription.status}) 
      for subscription with id ${subscription.id}
    `);
  }

  // Update metadata about the subscription
  subscription.charges = (subscription.charges || 0) + 1;

  await Promise.all([
    updateSubscription(subscription),
    await proposalDb.update({
      id: subscription.proposalId,
      paymentState: PAYMENT_STATUSES.FAILED,
    }),
  ]);
};
