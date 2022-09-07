import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';
import { createSubscriptionPayment } from '../handlers/createSubscriptionPayment';
import { commonsDb } from '../../commons/db';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';
import { createEvent } from '../../util/db/eventDbService';
import { subscriptionDb } from '../db';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import { Price } from '../../shared/schemas/price';


interface CreateSubscription {
  commonId: string
  userId: string
  price: Price
  cardId: string
  paymentId: string
}

export const createSubscription = async ({ commonId, userId, price, cardId, paymentId }: CreateSubscription): Promise<IPayment> => {
  // Acquire the required data
  const common = await commonsDb.get(commonId, true);

  // Save the created subscription
  const subscription: ISubscription = await subscriptionDb.add({
    charges: 0,
    lastChargedAt: null,
    canceledAt: null,

    userId,
    cardId,
    contributionSourceType: CONTRIBUTION_SOURCE_TYPE.COMMON_IMMEDIATE,

    dueDate: firestore.Timestamp.now(),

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

  // Subscription is created so broadcast that
  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: EVENT_TYPES.SUBSCRIPTION_CREATED,
  });

  // Charge the subscription for the initial payment
  const payment = await createSubscriptionPayment({
    subscriptionId: subscription.id,
    paymentId,
    sessionId: v4(),
  });

  if (payment.status === PAYMENT_STATUSES.PENDING) await subscriptionDb.delete(subscription.id);

  return payment;
};
