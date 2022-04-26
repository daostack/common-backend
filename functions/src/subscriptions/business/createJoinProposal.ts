import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';
import { createSubscriptionPayment } from '../handlers/createPayment';
import { addCommonMemberByProposalId } from '../../commons/business';
import { commonsDb } from '../../commons/db';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IProposal } from '../../shared/interfaces/proposals/IProposal';
import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';
import { createEvent } from '../../util/db/eventDbService';
import { CommonError } from '../../util/errors';
import { subscriptionDb } from '../db';
import { cardDb } from '../../payments/db/cards';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { PROPOSAL_TYPES } from '../../shared/enums/PROPOSAL_TYPES';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';


export const createSubscriptionJoinProposal = async (proposal: IProposal): Promise<ISubscription> => {
  if (!proposal || !proposal.id) {
    throw new CommonError('Cannot create subscription without proposal');
  }

  if (proposal.type !== PROPOSAL_TYPES.JOIN_REQUEST) {
    throw new CommonError('Cannot create subscription for proposals that are not join proposals', { proposal });
  }

  // Check if there is already subscription created for the common
  if (await subscriptionDb.exists({ proposalId: proposal.id })) {
    throw new CommonError('There is already an active subscription for this proposal', { proposal });
  }

  // Acquire the required data
  const card = await cardDb.get(proposal.join.cardId);
  const common = await commonsDb.get(proposal.commonId);

  // Save the created subscription
  const subscription: ISubscription = await subscriptionDb.add({
    charges: 0,
    lastChargedAt: undefined,
    canceledAt: undefined,

    proposalId: proposal.id,
    userId: proposal.proposerId,
    cardId: card.id,
    contributionSourceType: CONTRIBUTION_SOURCE_TYPE.JOIN_PROPOSAL,

    dueDate: firestore.Timestamp.now(),

    amount: proposal.join.funding,

    status: 'Active',
    revoked: false,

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
    sessionId: v4(),
  });

  if (payment.status === PAYMENT_STATUSES.CONFIRMED && subscription.contributionSourceType === CONTRIBUTION_SOURCE_TYPE.JOIN_PROPOSAL) {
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
