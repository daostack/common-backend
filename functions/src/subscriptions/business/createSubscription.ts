import { Timestamp } from 'firebase-admin/firestore';
import { v4 } from 'uuid';
import { createSubscriptionPayment } from '../handlers/createSubscriptionPayment';
import { commonsDb } from '../../commons/db/common';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { createEvent } from '../../util/dbutils/eventDbService';
import { subscriptionDb } from '../db';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { Price } from '../../shared/schemas/price';
import dayjs from 'dayjs';
import { SUBSCRIPTION_STATUS } from '../../shared/enums/SUBSCRIPTION_STATUS';
import { TransactionManager } from '../../util/dbutils/TransactionManager';


interface CreateSubscription {
  commonId: string
  userId: string
  price: Price
  cardId: string
  proposalId?: string
  paymentId: string
  startAt?: Date
  contributionSourceType: CONTRIBUTION_SOURCE_TYPE
}

export const createSubscription = async ({
  commonId,
  userId,
  price,
  cardId,
  paymentId,
  proposalId,
  startAt,
  contributionSourceType
}: CreateSubscription, manager: TransactionManager) => {

  const common = await commonsDb.get(commonId, true, manager);

  const subscription: Subscription = await subscriptionDb.add({
    charges: 0,
    lastChargedAt: null,
    canceledAt: null,
    ...(proposalId && { proposalId }),
    userId,
    cardId,
    contributionSourceType,

    dueDate: startAt ? Timestamp.fromDate(startAt) : Timestamp.now(),

    price,

    status: SUBSCRIPTION_STATUS.Active,
    revoked: false,

    paymentFailures: [],

    commonId: common.id
  }, manager);

  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: EVENT_TYPES.SUBSCRIPTION_CREATED,
  }, manager);

  if (startAt && dayjs(startAt).isAfter(dayjs())) return subscription;

  const payment = await createSubscriptionPayment({
    subscriptionId: subscription.id,
    paymentId,
    sessionId: v4(),
    contributionSourceType
  }, manager);

  return payment;
};
