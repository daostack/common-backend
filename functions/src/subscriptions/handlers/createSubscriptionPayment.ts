import * as yup from 'yup';

import { validate } from '../../util/validate';
import { subscriptionDb } from '../database';
import { proposalDb } from '../../proposals/database';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import { chargeBuyerToken } from '../../payments/business/payme/payIn/chargeBuyerToken';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { CONTRIBUTIONS } from '../../shared/enums/CONTRIBUTIONS';
import { createEvent } from '../../util/db/eventDbService';
import { handleFailedSubscriptionPayment } from './handleFailedSubscriptionPayment'
import { handleSuccessfulSubscriptionPayment } from './handleSuccessfulSubscriptionPayment'
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { SUBSCRIPTION_BASE } from '../../shared/enums/SUBSCRIPTION_BASE';

const createSubscriptionPaymentValidationSchema = yup.object({
  subscriptionId: yup.string()
    .uuid()
    .required(),

  sessionId: yup.string()
    .required()
});


export const createSubscriptionPayment = async (subscriptionBase: SUBSCRIPTION_BASE, payload: yup.InferType<typeof createSubscriptionPaymentValidationSchema>): Promise<IPayment> => {
  // Validate the data
  await validate(payload, createSubscriptionPaymentValidationSchema);

  // Find the subscription and the proposal for it
  const subscription = await subscriptionDb.get(payload.subscriptionId);

  // If this is the initial subscription charge
  // update the proposal as well
  if (
    subscriptionBase === SUBSCRIPTION_BASE.PROPOSAL
    && subscription.charges === 0
  ) {
    await proposalDb.update({
      id: subscription.proposalId,
      paymentState: PAYMENT_STATUSES.PENDING
    });
  }

  // The cardID and if the user is the owner of that card will be validated in that function. Also the Id of the
  // proposal will be used as idempotency key, so we are insured that only one payment will be made for one proposal
  // (of one-time type)
  const payment = await chargeBuyerToken(
    subscriptionBase,
    CONTRIBUTIONS.SUBSCRIPTION,
    {
      proposal: await proposalDb.getProposal(subscription.proposalId),
      common: 
      subscriptionId: payload.subscriptionId,
    }
  );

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
