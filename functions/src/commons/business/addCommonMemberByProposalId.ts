
import { proposalsDb } from '../../proposals/db/proposals';
import { commonsDb } from '../db/common';
import { CommonError } from '../../util/errors';
import { MemberAdmittance } from '../../shared/interfaces/governance/proposals/MemberAdmittance';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { addCommonMember } from './addCommonMember';
import { createEvent } from '../../util';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { cardDb } from '../../payments/db/cards';
import { createPayment } from '../../payments/business/createPayment';
import { createSubscription } from '../../subscriptions/business/createSubscription';
import dayjs from 'dayjs';
import { v4 } from 'uuid';
import { CONTRIBUTION_SOURCE_TYPE } from '../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { governanceDb } from '../../governance/db';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { addBalance } from './balance/addBalance';
import { db } from '../../settings';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { findGovCircleWithIndex } from '../../util/helpers/findGovCircleWithIndex';
import { Payment } from '../../shared/interfaces/payments/Payment';
import { Subscription } from '../../shared/interfaces';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

export const addCommonMemberByProposalId = async (proposalId: string, manager: TransactionManager) => {
  const proposal = await proposalsDb.get(proposalId, true, manager) as MemberAdmittance;

  try {

    if (proposal.state === PROPOSAL_STATE.COMPLETED) {
      logger.notice("tried to executed a completed proposal", { proposal })
      return;
    }

    if (proposal.state !== PROPOSAL_STATE.PASSED && !proposal.local.optimisticAdmittance)
      throw new CommonError('Cannot add user from proposal, for which the proposal is not approved and member and member admittance is not optimistic', { proposalId });


    const { limitations, data: { args } } = proposal

    const { minFeeMonthly, minFeeOneTime, paymentMustGoThrough } = limitations

    const { feeMonthly, feeOneTime, proposerId, commonId } = args

    const common = await commonsDb.get(commonId, true, manager);

    const governance = await governanceDb.get({ commonId }, true, manager)

    findGovCircleWithIndex(governance.circles, proposal.local.defaultCircle)

    if (minFeeMonthly?.amount) {
      if (!feeMonthly || feeMonthly < minFeeMonthly)
        throw new CommonError('(addCommonMemberByProposalId) feeMonthly', proposal)
    }

    if (minFeeOneTime?.amount) {
      if (!feeOneTime || feeOneTime < minFeeOneTime)
        throw new CommonError('(addCommonMemberByProposalId) minFeeOneTime', proposal)
    }

    const card = (await cardDb.getMany({ ownerId: proposerId }, manager))[0]

    let payment: Payment | null = null;
    let subscriptionPayment: Payment | Subscription | null = null;

    if (minFeeMonthly || minFeeOneTime) {
      if (paymentMustGoThrough && !card) throw new CommonError("User doesnt have card", proposal)
      else if (card) {
        if (minFeeOneTime && feeOneTime) {
          payment = await createPayment({
            commonId,
            price: feeOneTime,
            proposalId,
            userId: proposerId,
            contributionSourceType: CONTRIBUTION_SOURCE_TYPE.MEMBER_ADMITTANCE
          }, manager)
          if (payment.status === PAYMENT_STATUSES.CONFIRMED) {
            logger.notice('Adding balance for one time payment', { payment, proposal })
            await addBalance({ commonId, amount: payment.price }, manager);
          }
          else throw new CommonError("payment failed", { proposal, payment })
        }
        if (minFeeMonthly && feeMonthly) {
          const startAt = minFeeOneTime?.amount ? dayjs().add(1, 'month').toDate() : undefined
          subscriptionPayment = await createSubscription({
            commonId,
            userId: proposerId,
            price: feeMonthly,
            cardId: card.id,
            paymentId: v4(),
            startAt,
            proposalId,
            contributionSourceType: CONTRIBUTION_SOURCE_TYPE.MEMBER_ADMITTANCE
          }, manager)
          if (!startAt && subscriptionPayment.status === PAYMENT_STATUSES.CONFIRMED) {
            logger.notice('Added balance for subscriptionPayment', { subscriptionPayment, proposal })
          }
          else if (!startAt && paymentMustGoThrough && subscriptionPayment?.status !== PAYMENT_STATUSES.CONFIRMED)
            throw new CommonError("subscriptionPayment failed", { proposal, subscriptionPayment })
        }
        logger.notice('charge card according to type, if both types exist, subscription from next month.')
      }
    }

    if (paymentMustGoThrough && !payment && !subscriptionPayment
      && (minFeeMonthly || minFeeOneTime)) throw new CommonError("Payment failed for member admittance proposal.", { proposal, payment })

    logger.info(
      'Adding a new member to the common',
      {
        common,
        proposal,
        newMemberId: proposal.data.args.proposerId,
      }
    );

    const guardedSubscriptionPayment = !minFeeOneTime ? subscriptionPayment as Payment : undefined;
    const paymentId = payment?.id || guardedSubscriptionPayment?.id;

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.COMPLETED, data: { paymentId } }, manager)

    // TODO: This wont work under a transaction
    const fromSupportersFlow = (await db.collection(COLLECTIONS.SupportersFlowTracker).where("memberAdmittaceProposalId", "==", proposal.id).get()).docs

    if (fromSupportersFlow.length && fromSupportersFlow[0]) {

      await fromSupportersFlow[0].ref.set({ completed: true }, { merge: true })

      await createEvent({
        type: EVENT_TYPES.USER_COMPLETED_SUPPORTERS_FLOW,
        objectId: proposal.id,
        userId: proposal.data.args.proposerId
      }, manager);
    }

    await addCommonMember(common, proposal.data.args.proposerId, [proposal.local.defaultCircle], !fromSupportersFlow.length, manager);

    await createEvent({
      type: EVENT_TYPES.REQUEST_TO_JOIN_COMPLETED,
      objectId: proposal.id,
      userId: proposal.data.args.proposerId
    }, manager);
  } catch (e) {
    logger.error('addCommonMemberByProposalId failed', { error: e, proposal })
    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED })

    await createEvent({
      type: EVENT_TYPES.REQUEST_TO_JOIN_REJECTED,
      objectId: proposal.id,
      userId: proposal.data.args.proposerId
    }, manager);
  }
};
