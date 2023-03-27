import * as yup from 'yup';

import { subscriptionDb } from '../db';
import { Payment } from '../../shared/interfaces/payments/Payment';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/dbutils/eventDbService';
import { handleFailedSubscriptionPayment } from './handleFailedPayment'
import { handleSuccessfulSubscriptionPayment } from './handleSuccessfulPayment'
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { createPayment } from '../../payments/business/createPayment';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

const createSubscriptionPaymentValidationSchema = yup.object({
  subscriptionId: yup.string()
    .required(),

  paymentId: yup.string(),

  sessionId: yup.string()
    .required(),

  proposalId: yup.string(),

  contributionSourceType: yup.string().oneOf(Object.values(CONTRIBUTION_SOURCE_TYPE)).defined().required()
});

type createSubscriptionPaymentPayload = yup.InferType<typeof createSubscriptionPaymentValidationSchema>


export const createSubscriptionPayment = async (payload: createSubscriptionPaymentPayload, manager: TransactionManager): Promise<Payment> => {
  const validatedPayload = await createSubscriptionPaymentValidationSchema.validate(payload);

  const subscription = await subscriptionDb.get(validatedPayload.subscriptionId, true, manager);

  const payment = await createPayment({
    commonId: subscription.commonId,
    subscriptionId: validatedPayload.subscriptionId,
    price: subscription.price,
    userId: subscription.userId,
    paymentId: validatedPayload?.paymentId,
    contributionSourceType: validatedPayload.contributionSourceType,
    ...(validatedPayload?.proposalId && { proposalId: validatedPayload?.proposalId })
  }, manager);

  logger.info(`Charging finished for subscription payment with ID ${payment.id} with status ${payment.status}`, {
    payment,
    subscription
  });

  if (payment.status === PAYMENT_STATUSES.CONFIRMED) {
    await handleSuccessfulSubscriptionPayment(subscription, payment, manager);

  } else {
    await createEvent({
      type: EVENT_TYPES.SUBSCRIPTION_PAYMENT_FAILED,
      objectId: payment.id,
      userId: subscription.userId
    });
    await handleFailedSubscriptionPayment(subscription, payment, manager);

  }

  return payment;
};
