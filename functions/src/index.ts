import './util/logger';

import * as cron from './crons';
import * as event from './event';
import * as messageTriggers from './discussionMessage/triggers';
import { commonsTriggers } from './commons';
import * as discussionTriggers from './discussion/triggers';
import * as permissionTriggers from './permissions/triggers';
import * as paymentTriggers from './payments/triggers';

import { paymentsApp, paymentsCrons } from './payments';
import { usersApp } from './users';
import { commonsApp } from './commons';
import { proposalsCrons, proposalsTriggers, proposalsApp } from './proposals';
import { subscriptionsApp } from './subscriptions';
import { metadataApp } from './metadata';
import { discussionApp } from './discussion';
import { discussionMessagesApp } from './discussionMessage';
import { permissionApp } from './permissions';
import { dailySubscriptionCron } from './subscriptions/cron/dailySubscriptionCron';
import { moderationApp } from './moderation';
import { reportsApp } from './reports';
import { notificationsApp, commonNotificationListener } from './notification';
import { governanceApp } from './governance';

// --- Express apps
export const users = usersApp;
export const commons = commonsApp;
export const metadata = metadataApp;
export const payments = paymentsApp;
export const proposals = proposalsApp;
export const subscriptions = subscriptionsApp;
export const discussions = discussionApp;
export const discussionMessages = discussionMessagesApp;
export const permissions = permissionApp;
export const moderation = moderationApp;
export const reports = reportsApp;
export const notifications = notificationsApp;
export const governance = governanceApp;

// --- Triggers and Subscriptions
exports.eventSub = event;
exports.notificationSub = commonNotificationListener;
exports.proposalCrons = proposalsCrons;
exports.paymentsCrons = paymentsCrons;
exports.messageTriggers = messageTriggers;
exports.proposalTriggers = proposalsTriggers;
exports.paymentTriggers = paymentTriggers;
exports.commonsTriggers = commonsTriggers;
exports.discussionTriggers = discussionTriggers;
exports.permissionTriggers = permissionTriggers;
exports.dailySubscriptionsCron = dailySubscriptionCron;

exports.cronJobs = cron;
