import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';
import { createSubscriptionPayment } from '../handlers/createSubscriptionPayment';
import { addCommonMemberByProposalId } from '../../common/business/addCommonMember';
import { commonDb } from '../../common/database';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IProposal } from '../../shared/interfaces/IProposal';
import { ICommon } from '../../shared/interfaces/ICommon';
import { ISubscription } from '../../shared/interfaces/ISubscription';
import { createEvent } from '../../util/db/eventDbService';
import { CommonError } from '../../util/errors';
import { subscriptionDb } from '../database';
import { cardDb } from '../../payments/db/cards';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { PROPOSAL_TYPES } from '../../shared/enums/PROPOSAL_TYPES';
import { SUBSCRIPTION_BASE } from '../../shared/enums/SUBSCRIPTION_BASE';
import { SUBSCRIPTION_STATUSES } from '../../shared/enums/SUBSCRIPTION_STATUSES';

interface ICreateSubscriptionPayload {
  proposal?: IProposal;

  common?: ICommon;

  fundingAmount: number;

  userId: string;

  cardId: string;
}

const createProposalSubscription = async (
  {
    proposal,
    fundingAmount,
    userId,
    cardId,
  } : ICreateSubscriptionPayload
): Promise<ISubscription> => {
  if (!proposal || !proposal.id) {
    throw new CommonError('Cannot create a corresponding subscription without a proposal');
  }

  if (proposal.type !== PROPOSAL_TYPES.JOIN_REQUEST) {
    throw new CommonError('Cannot create a subscription for proposals that are not join proposals', { proposal });
  }

  // Check if there is already subscription created for the proposal
  if (await subscriptionDb.exists({ proposalId: proposal.id })) {
    throw new CommonError('There is already an active subscription for this proposal', { proposal });
  }

  // Acquire the required data
  const card = await cardDb.get(cardId);
  const common = await commonDb.get(proposal.commonId);

  // Save the created subscription
  return (await subscriptionDb.add({
    charges: 0,
    lastChargedAt: undefined,

    proposalId: proposal.id,
    userId,
    cardId: card.id,

    dueDate: firestore.Timestamp.now(),

    amount: fundingAmount,

    status: SUBSCRIPTION_STATUSES.ACTIVE,
    revoked: false,

    metadata: {
      common: {
        id: common.id,
        name: common.name,
      },
    },
  }));
};

const createCommonSubscription = async (
  {
    common,
    fundingAmount,
    userId,
    cardId,
  } : ICreateSubscriptionPayload
): Promise<ISubscription> => {
  if (!common || !common.id) {
    throw new CommonError('Cannot create a corresponding subscription without a common');
  }

  // Check if there is already subscription created for the proposal
  if (await subscriptionDb.exists({ commonId: common.id, userId })) {
    throw new CommonError('There is already an active subscription for this common\'s member', { common, userId });
  }

  // Verify if the card exists
  const card = await cardDb.get(cardId);

  // Save the created subscription
  return (await subscriptionDb.add({
    charges: 0,
    lastChargedAt: undefined,

    userId,
    cardId: card.id,

    dueDate: firestore.Timestamp.now(),

    amount: fundingAmount,

    status: SUBSCRIPTION_STATUSES.ACTIVE,
    revoked: false,

    metadata: {
      common: {
        id: common.id,
        name: common.name,
      },
    },
  }));
};

/**
 * Creates a subscription based on SUBSCRIPTION_BASE
 *
 * @param proposal - The proposal for which we want to create the subscription
 * @param common - The common for which we want to create the subscription
 *
 * @throws { CommonError } - If the proposal/common is not provided
 * @throws { CommonError } - If the proposal is not a join proposal
 * @throws { CommonError } - If there is already an active subscription for the proposal/common's member provided
 */
export const createSubscription = async (subscriptionBase: SUBSCRIPTION_BASE, payload: ICreateSubscriptionPayload): Promise<ISubscription> => {
  let subscription: ISubscription;

  switch(subscriptionBase) {
    case SUBSCRIPTION_BASE.PROPOSAL:
      subscription = await createProposalSubscription(payload);
      break;
    case SUBSCRIPTION_BASE.COMMON:
      subscription = await createCommonSubscription(payload);
      break;
    default:
      throw new CommonError('Cannot recognize a subscription\'s base');
  }

  // Subscription is created so broadcast that
  await createEvent({
    userId: subscription.userId,
    objectId: subscription.id,
    type: EVENT_TYPES.SUBSCRIPTION_CREATED,
  });

  // Charge the subscription for the initial payment
  const payment = await createSubscriptionPayment(
    subscriptionBase,
    {
      subscriptionId: subscription.id,
      sessionId: v4(),
    }
  );

  if (payment.status === PAYMENT_STATUSES.CONFIRMED) {
    // Add the member to the common
    await addCommonMemberByProposalId(proposal.id);

    // Broadcast the event for the join proposal executed
    await createEvent({
      type: EVENT_TYPES.REQUEST_TO_JOIN_EXECUTED,
      userId: proposal.proposerId,
      objectId: proposal.id,
    });
  } else {
    logger.warn('Initial subscription payment for subscription failed!', { subscription, payment });

    await subscriptionDb.delete(subscription.id);
  }

  return subscription;
};
