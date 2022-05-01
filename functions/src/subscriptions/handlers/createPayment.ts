import * as yup from 'yup';

import { validate } from '../../util/validate';
import { subscriptionDb } from '../db';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';
import { handleFailedSubscriptionPayment } from './handleFailedPayment'
import { handleSuccessfulSubscriptionPayment } from './handleSuccessfulPayment'
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { chargeBuyerTokenImmediateContribution } from '../../payments/business/payme/payIn/chargeBuyerTokenImmediateContribution';

const createSubscriptionPaymentValidationSchema = yup.object({
  subscriptionId: yup.string()
    .required(),

  paymentId: yup.string(),

  sessionId: yup.string()
    .required()
});


export const createSubscriptionPayment = async (payload: yup.InferType<typeof createSubscriptionPaymentValidationSchema>): Promise<IPayment> => {
  // Validate the data
  await validate(payload, createSubscriptionPaymentValidationSchema);

  // Find the subscription and the proposal for it
  const subscription = await subscriptionDb.get(payload.subscriptionId);

  const payment = await chargeBuyerTokenImmediateContribution({ commonId: subscription.metadata.common.id, subscriptionId: payload.subscriptionId, amount: subscription.amount, userId: subscription.userId });

  logger.info(`Charging finished for subscription payment with ID ${payment.id} with status ${payment.status}`, {
    payment,
    subscription
  });

  if (payment.status === PAYMENT_STATUSES.CONFIRMED) {
    await handleSuccessfulSubscriptionPayment(subscription, payment);

  } else {
    await createEvent({
      type: EVENT_TYPES.SUBSCRIPTION_PAYMENT_FAILED,
      objectId: payment.id,
      userId: subscription.userId
    });
    await handleFailedSubscriptionPayment(subscription, payment);

  }

  return payment;
};
