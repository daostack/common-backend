import * as functions from "firebase-functions";

import { commonApp, commonRouter } from "../util";
import { RUNTIME_OPTIONS, env } from "../shared/configs";
import { sendEmail, markSeen } from "./controllers";

const notifications = commonRouter();

notifications.post("/send-email", sendEmail);

notifications.post("/seen", markSeen);

const options = {
  unauthenticatedRoutes: ["/send-email"],
};
export const notificationsApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(notifications, options));
