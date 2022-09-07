import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';
import { createSubscriptionPayment } from '../handlers/createSubscriptionPayment';
import { commonsDb } from '../../commons/db';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { createEvent } from '../../util/db/eventDbService';
import { subscriptionDb } from '../db';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { Price } from '../../shared/schemas/price';
import dayjs from 'dayjs';


interface CreateSubscription {
  commonId: string
  userId: string
  price: Price
  cardId: string
  paymentId: string
  startAt?: Date
}

export const createSubscription = async ({
  commonId,
  userId,
  price,
  cardId,
  paymentId,
  startAt
}: CreateSubscription) => {

  const common = await commonsDb.get(commonId, true);

  const subscription: Subscription = await subscriptionDb.add({
    charges: 0,
    lastChargedAt: null,
    canceledAt: null,

    userId,
    cardId,
    contributionSourceType: CONTRIBUTION_SOURCE_TYPE.COMMON_IMMEDIATE,

    dueDate: startAt ? firestore.Timestamp.fromDate(startAt) : firestore.Timestamp.now(),

    price,

    status: 'Active',
    revoked: false,

    paymentFailures: [],

    metadata: {
      common: {
        id: common.id,
        name: common.name,
      },
    },
  });

  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: EVENT_TYPES.SUBSCRIPTION_CREATED,
  });

  if (startAt && dayjs(startAt).isAfter(dayjs())) return subscription;

  const payment = await createSubscriptionPayment({
    subscriptionId: subscription.id,
    paymentId,
    sessionId: v4(),
  });

  if (payment.status === PAYMENT_STATUSES.PENDING) await subscriptionDb.delete(subscription.id);

  return payment;
};
