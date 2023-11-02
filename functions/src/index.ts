import "./util/logger";
import "./util/coverage";
import "./globalConfig";

import { onRequest } from "firebase-functions/v2/https";
import * as cronJobs from "./crons";
import { commonsTriggers, commonsAppConfig } from "./commons";
import * as discussionTriggers from "./discussion/triggers";

import { paymentsAppConfig, paymentsCrons } from "./payments";
import { usersAppConfig } from "./users";
import { proposalCrons, proposalsAppConfig } from "./proposals";
import { subscriptionsAppConfig } from "./subscriptions";
import { metadataAppConfig } from "./metadata";
import { discussionAppConfig } from "./discussion";
import { dailySubscriptionsCron } from "./subscriptions/cron/daily";
import { moderationAppConfig } from "./moderation";
import { notificationsAppConfig } from "./notification";
import { governanceAppConfig } from "./governance";
import { reportsAppConfig } from "./reports";
import { chatAppConfig, chatTriggers } from "./chat";
import { resizeImageOnUpload } from "./storage";
import { commonApp } from "./util";
import { env } from "./shared/configs";

export const api = onRequest(
  { cors: true, memory: env.functions.api?.memory ?? "512MiB" },
  commonApp([
    { path: "/users", ...usersAppConfig },
    { path: "/commons", ...commonsAppConfig },
    { path: "/metadata", ...metadataAppConfig },
    { path: "/payments", ...paymentsAppConfig },
    { path: "/proposals", ...proposalsAppConfig },
    { path: "/subscriptions", ...subscriptionsAppConfig },
    { path: "/discussions", ...discussionAppConfig },
    { path: "/moderation", ...moderationAppConfig },
    { path: "/notifications", ...notificationsAppConfig },
    { path: "/governance", ...governanceAppConfig },
    { path: "/reports", ...reportsAppConfig },
    { path: "/chat", ...chatAppConfig },
  ])
);

// Triggers
export { eventSub } from "./event";
export {
  paymentsCrons,
  commonsTriggers,
  discussionTriggers,
  chatTriggers,
  resizeImageOnUpload,
};

// Cron Jobs
export { cronJobs, proposalCrons, dailySubscriptionsCron };
