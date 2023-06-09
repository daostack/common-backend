import { Timestamp } from "firebase-admin/firestore";
import { v4 } from "uuid";
import { createSubscriptionPayment } from "../handlers/createSubscriptionPayment";
import { commonsDb } from "../../commons/db/common";
import {
  EVENT_TYPES,
  CONTRIBUTION_SOURCE_TYPE,
  SUBSCRIPTION_STATUS,
} from "../../shared/enums";
import { Subscription } from "../../shared/interfaces";
import { createEvent } from "../../util/db";
import { subscriptionDb } from "../db";
import { Price } from "../../shared/schemas";
import dayjs from "dayjs";

interface CreateSubscription {
  commonId: string;
  userId: string;
  price: Price;
  cardId: string;
  proposalId?: string;
  paymentId: string;
  startAt?: Date;
  contributionSourceType: CONTRIBUTION_SOURCE_TYPE;
}

export const createSubscription = async ({
  commonId,
  userId,
  price,
  cardId,
  paymentId,
  proposalId,
  startAt,
  contributionSourceType,
}: CreateSubscription) => {
  const common = await commonsDb.get(commonId, true);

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

    commonId: common.id,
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
    contributionSourceType,
  });

  return payment;
};
