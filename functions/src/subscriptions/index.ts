import * as functions from "firebase-functions";

import { commonApp, commonRouter } from "../util";
import { RUNTIME_OPTIONS, env } from "../shared/configs";
import { cancel, update } from "./controllers";

const router = commonRouter();

router.post("/cancel", cancel);

router.post("/update", update);

export const subscriptionsApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(router));
