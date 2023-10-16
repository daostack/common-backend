import { chargeSubscriptions } from "../business";
import { runTriggerMiddlewares } from "../../util";
import { onSchedule } from "firebase-functions/v2/scheduler";

/**
 * Runs the daily crons job, responsible for charging the subscriptions
 * due and revoking memberships for canceled subscription
 */
export const dailySubscriptionsCron = onSchedule(
  "17 5 * * *", // => every day at 05:17 AM
  () =>
    runTriggerMiddlewares(async () => {
      await Promise.all([chargeSubscriptions()]);
    })
);
