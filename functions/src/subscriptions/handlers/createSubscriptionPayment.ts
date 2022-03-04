import * as yup from 'yup';

import { validate } from '../../util/validate';
import { subscriptionDb } from '../database';
import { proposalDb } from '../../proposals/database';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';
import { handleFailedSubscriptionPayment } from './handleFailedSubscriptionPayment'
import { handleSuccessfulSubscriptionPayment } from './handleSuccessfulSubscriptionPayment'
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { chargeBuyerTokenJoinProposal } from '../../payments/business/payme/payIn/chargeBuyerTokenJoinProposal';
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

  // If this is the initial subscription charge
  // update the proposal as well
  if (subscription.charges === 0 && subscription.contributionSourceType === CONTRIBUTION_SOURCE_TYPE.JOIN_PROPOSAL) {
    await proposalDb.update({
      id: subscription.proposalId,
      paymentState: PAYMENT_STATUSES.PENDING
    });
  }

  let payment: IPayment;

  if (subscription.contributionSourceType === CONTRIBUTION_SOURCE_TYPE.JOIN_PROPOSAL) {
    payment = await chargeBuyerTokenJoinProposal({ proposalId: subscription.proposalId, subscriptionId: payload.subscriptionId, amount: subscription.amount })
  } else {
    payment = await chargeBuyerTokenImmediateContribution({ commonId: subscription.metadata.common.id, subscriptionId: payload.subscriptionId, amount: subscription.amount, userId: subscription.userId })
  }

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
