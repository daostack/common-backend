import "./util/logger";
import "./util/coverage";
import { onRequest } from "firebase-functions/v2/https";
import * as cron from "./crons";
import { commonsTriggers, commonsAppConfig } from "./commons";
import * as discussionTriggers from "./discussion/triggers";

import { paymentsAppConfig, paymentsCrons } from "./payments";
import { usersAppConfig } from "./users";
import { proposalsCrons, proposalsAppConfig } from "./proposals";
import { subscriptionsAppConfig } from "./subscriptions";
import { metadataAppConfig } from "./metadata";
import { discussionAppConfig } from "./discussion";
import { dailySubscriptionCron } from "./subscriptions/cron/daily";
import { moderationAppConfig } from "./moderation";
import { notificationsAppConfig } from "./notification";
import { governanceAppConfig } from "./governance";
import { reportsAppConfig } from "./reports";
import { chatAppConfig, chatTriggers } from "./chat";
import { commonApp } from "./util";
import { RUNTIME_OPTIONS, env } from "./shared/configs";
import { setGlobalOptions } from "firebase-functions/v2/options";

setGlobalOptions({
  region: env.functions.defaultRegion[0],
  timeoutSeconds: RUNTIME_OPTIONS.timeoutSeconds,
});

exports.api = onRequest(
  { cors: true },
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
exports.paymentsCrons = paymentsCrons;
exports.commonsTriggers = commonsTriggers;
exports.discussionTriggers = discussionTriggers;
exports.chatTriggers = chatTriggers;
export { eventSub } from "./event";

// Cron Jobs
exports.proposalCrons = proposalsCrons;
exports.dailySubscriptionsCron = dailySubscriptionCron;
exports.cronJobs = cron;
