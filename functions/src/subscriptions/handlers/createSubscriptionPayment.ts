import * as yup from 'yup';

import { validate } from '../../util/validate';
import { subscriptionDb } from '../database';
import { proposalDb } from '../../proposals/database';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import { chargeBuyerTokenOneTime } from '../../payments/business/payme/payin/chargeBuyerTokenOneTime';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';
import { handleFailedSubscriptionPayment } from './handleFailedSubscriptionPayment'
import { handleSuccessfulSubscriptionPayment } from './handleSuccessfulSubscriptionPayment'
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';

const createSubscriptionPaymentValidationSchema = yup.object({
  subscriptionId: yup.string()
    .uuid()
    .required(),

  sessionId: yup.string()
    .required()
});


export const createSubscriptionPayment = async (payload: yup.InferType<typeof createSubscriptionPaymentValidationSchema>): Promise<IPayment> => {
  // Validate the data
  await validate(payload, createSubscriptionPaymentValidationSchema);

  // Find the subscription and the proposal for it
  const subscription = await subscriptionDb.get(payload.subscriptionId);
  const subscriptionJoin = await proposalDb.getJoinRequest(subscription.proposalId);

  // If this is the initial subscription charge
  // update the proposal as well
  if (subscription.charges === 0) {
    await proposalDb.update({
      id: subscription.proposalId,
      paymentState: PAYMENT_STATUSES.PENDING
    });
  }

  // The cardID and if the user is the owner of that card will be validated in that function. Also the Id of the
  // proposal will be used as idempotency key, so we are insured that only one payment will be made for one proposal
  // (of one-time type)
  
  let payment = await chargeBuyerTokenOneTime(subscription.proposalId)

  logger.info(`Charging finished for subscription payment with ID ${payment.id} with status ${payment.status}`, {
    payment,
    subscription
  });

  if ( payment.status === PAYMENT_STATUSES.CONFIRMED ) {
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
