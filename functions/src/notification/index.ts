import { commonRouter } from "../util";
import { sendEmail, markSeen } from "./controllers";
import { ExpressAppConfig } from "../shared/interfaces";

const notifications = commonRouter();

notifications.post("/send-email", sendEmail);

notifications.post("/seen", markSeen);

export const notificationsAppConfig: ExpressAppConfig = {
  unauthenticatedRoutes: ["/send-email"],
  router: notifications,
};
