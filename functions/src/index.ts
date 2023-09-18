import "./util/logger";
import "./util/coverage";
import { onRequest } from "firebase-functions/v2/https";
import * as cron from "./crons";
import { commonsTriggers, commonsAppConfig } from "./commons";
import * as discussionTriggers from "./discussion/triggers";

import { paymentsAppConfig, paymentsCrons } from "./payments";
import { usersAppConfig } from "./users";
import {
  proposalsCrons,
  proposalsTriggers,
  proposalsAppConfig,
} from "./proposals";
import { subscriptionsAppConfig } from "./subscriptions";
import { metadataAppConfig } from "./metadata";
import { discussionAppConfig } from "./discussion";
import { dailySubscriptionCron } from "./subscriptions/cron/daily";
import { moderationAppConfig } from "./moderation";
import { notificationsAppConfig } from "./notification";
import { governanceAppConfig } from "./governance";
import { reportsAppConfig } from "./reports";
import { chatAppConfig, chatTriggers } from "./chat";
import { commonEventListeners } from "./event";
import { commonApp } from "./util";
import { RUNTIME_OPTIONS, env } from "./shared/configs";
import { setGlobalOptions } from "firebase-functions/v2/options";

setGlobalOptions({
  region: env.functions.defaultRegion[0],
  minInstances: RUNTIME_OPTIONS.minInstances,
  timeoutSeconds: RUNTIME_OPTIONS.timeoutSeconds,
});

exports.api = onRequest(
  commonApp([
    { path: "/users", ...usersAppConfig },
    { path: "/commons", ...commonsAppConfig },
    { path: "/metadata", ...metadataAppConfig },
    { path: "/payments", ...paymentsAppConfig },
    { path: "/proposals", ...proposalsAppConfig },
    { path: "/subscriptions", ...subscriptionsAppConfig },
    { path: "/discussion", ...discussionAppConfig },
    { path: "/moderation", ...moderationAppConfig },
    { path: "/notifications", ...notificationsAppConfig },
    { path: "/governance", ...governanceAppConfig },
    { path: "/reports", ...reportsAppConfig },
    { path: "/chat", ...chatAppConfig },
  ])
);

// --- Triggers and Subscriptions
exports.eventSub = commonEventListeners;
exports.proposalCrons = proposalsCrons;
exports.paymentsCrons = paymentsCrons;
exports.proposalTriggers = proposalsTriggers;
exports.commonsTriggers = commonsTriggers;
exports.chatTriggers = chatTriggers;
exports.discussionTriggers = discussionTriggers;
exports.dailySubscriptionsCron = dailySubscriptionCron;

exports.cronJobs = cron;
