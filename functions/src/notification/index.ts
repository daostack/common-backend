import * as functions from "firebase-functions";

import { commonApp, commonRouter, runTriggerMiddlewares } from "../util";
import { RUNTIME_OPTIONS, env } from "../shared/configs";
import { IEvent, Notification } from "../shared/interfaces";
import { processEventForEmail } from "./business";
import { sendEmail, markSeen } from "./controllers";
import { notifyEvent } from "./business/notifyEvent";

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

export const commonNotificationListener = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document("/notification/{id}")
  .onCreate((snap) =>
    runTriggerMiddlewares(async () => {
      await processEventForEmail(snap.data() as Notification);
      await notifyEvent(snap.data() as IEvent);
    })
  );
