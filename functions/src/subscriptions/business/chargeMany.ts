import { Timestamp } from "firebase-admin/firestore";

import { chargeSubscription } from "./charge";
import { SUBSCRIPTION_STATUS } from "../../shared/enums";
import { SubscriptionsCollection } from "../db/SubscriptionsCollection";

/**
 *  Charges all subscriptions that are due today. Only
 *  to be used from the crons job!
 */
export const chargeSubscriptions = async (): Promise<void> => {
  logger.info(`Beginning subscription charging for ${new Date().getDate()}`);

  const subscriptionsDueToday = await SubscriptionsCollection.where(
    "dueDate",
    "<=",
    Timestamp.fromMillis(new Date().setHours(23, 59, 59, 999))
  )
    .where("status", "in", [
      SUBSCRIPTION_STATUS.Active,
      SUBSCRIPTION_STATUS.PaymentFailed,
    ])
    .get();

  const promiseArr: Promise<unknown>[] = [];

  for (const subscriptionDueToday of subscriptionsDueToday.docs) {
    const subscriptionEntity = subscriptionDueToday.data();

    if (subscriptionEntity.status === SUBSCRIPTION_STATUS.PaymentFailed) {
      if (subscriptionEntity.paymentFailures.length > 3) {
        logger.error(`
          Subscription (${subscriptionEntity.id}) with more than 
          3 failed payment was tried to be charged!
        `);

        continue;
      }
    }

    if (
      subscriptionEntity.status === SUBSCRIPTION_STATUS.Active ||
      subscriptionEntity.status === SUBSCRIPTION_STATUS.PaymentFailed
    ) {
      promiseArr.push(
        (async () => {
          logger.info(
            `Charging subscription (${subscriptionEntity.id}) with ${
              subscriptionEntity.price.amount / 100
            } ${subscriptionEntity.price.currency}`,
            {
              subscription: subscriptionEntity,
              date: new Date(),
            }
          );

          try {
            await chargeSubscription(subscriptionEntity);
          } catch (e) {
            logger.warn("Error occurred while trying to charge subscription", {
              error: e,
            });
          }
        })()
      );
    } else {
      logger.error(`
        Subscription (${subscriptionEntity.id}) with unsupported 
        status (${subscriptionEntity.status}) was in the charge loop.
      `);
    }
  }

  await Promise.all(promiseArr);

  logger.info(`Subscriptions charged successfully`);
};
