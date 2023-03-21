import * as functions from 'firebase-functions';

import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { chargeSubscriptions } from '../business';

/**
 * Runs the daily crons job, responsible for charging the subscriptions
 * due and revoking memberships for canceled subscription
 */
export const dailySubscriptionCron = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .pubsub
  .schedule('17 5 * * *') // => every day at 05:17 AM
  .onRun(async () => {
    await Promise.all([
      chargeSubscriptions(),
    ]);
  });
