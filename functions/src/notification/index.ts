import { authenticate, commonRouter } from "../util";
import { sendEmail, markSeen } from "./controllers";
import { ExpressAppConfig } from "../shared/interfaces";

const notifications = commonRouter();

// Unauthenticated routes
notifications.post("/send-email", sendEmail);

// Authenticated routes
notifications.use(authenticate);

notifications.post("/seen", markSeen);

export const notificationsAppConfig: ExpressAppConfig = {
  router: notifications,
};
