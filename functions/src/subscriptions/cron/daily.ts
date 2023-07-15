import * as functions from "firebase-functions";

import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import { chargeSubscriptions } from "../business";
import { runTriggerMiddlewares } from "../../util";

/**
 * Runs the daily crons job, responsible for charging the subscriptions
 * due and revoking memberships for canceled subscription
 */
export const dailySubscriptionCron = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .pubsub.schedule("17 5 * * *") // => every day at 05:17 AM
  .onRun(() =>
    runTriggerMiddlewares(async () => {
      await Promise.all([chargeSubscriptions()]);
    })
  );
