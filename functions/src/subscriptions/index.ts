import * as functions from "firebase-functions";

import { commonApp, commonRouter } from "../util";
import { RUNTIME_OPTIONS } from "../shared/configs/RUNTIME_OPTIONS";
import { CommonError } from "../util/errors";
import { responseExecutor } from "../util/responseExecutor";
import { cancelSubscription, revokeMemberships } from "./business";
import { CANCELLATION_REASON } from "../shared/enums/CANCELLATION_REASON";
import { subscriptionDb } from "./database";
import { env } from "../shared/configs/env";

const router = commonRouter();

router.post("/cancel", async (req, res, next) => {
  await responseExecutor(
    async () => {
      const { subscriptionId } = req.body;

      if (!subscriptionId) {
        throw new CommonError(
          "The subscription id is required, but not provided!"
        );
      }

      const subscription = await subscriptionDb.get(subscriptionId as string);

      if (subscription.userId !== req.user.uid) {
        throw new CommonError(`
        Cannot cancel subscription that is not yours
      `);
      }

      await cancelSubscription(
        subscription,
        CANCELLATION_REASON.CanceledByUser
      );
    },
    {
      req,
      res,
      next,
      successMessage: `Subscription successfully canceled`,
    }
  );
});

if (env.environment !== "production") {
  router.get("/subscription/revoke", async (_req, res) => {
    await revokeMemberships();

    res.send("Done!");
  });
}

export const subscriptionsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(
    commonApp(router, {
      unauthenticatedRoutes: ["/subscription/revoke", "/subscription/charge"],
    })
  );
