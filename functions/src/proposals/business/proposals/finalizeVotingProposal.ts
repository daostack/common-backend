import { Timestamp } from 'firebase-admin/firestore';
import { PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { commonsDb } from '../../../commons/db/common';
import { proposalsDb } from '../../db/proposals';
import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { ArgumentError } from '../../../util/errors';
import { FundsAllocation } from '../../../shared/interfaces/governance/proposals/FundsAllocation';
import { MemberAdmittance } from '../../../shared/interfaces/governance/proposals/MemberAdmittance';
import { AssignCircle } from '../../../shared/interfaces/governance/proposals/AssignCircle';
import { RemoveCircle } from '../../../shared/interfaces/governance/proposals/RemoveCircle';
import { CreateCircle } from '../../../shared/interfaces/governance/proposals/CreateCircle';
import { DeleteCommon } from '../../../shared/interfaces/governance/proposals/DeleteCommon';


/**
 * Does not perform validations if the proposal SHOULD be finalized
 */
export const finalizeVotingProposal = async (proposal: Proposal, state: PROPOSAL_STATE.FAILED | PROPOSAL_STATE.PASSED) => {
  if (!proposal) throw new ArgumentError('proposal', { proposal });
  if (proposal.state !== PROPOSAL_STATE.VOTING) throw new ArgumentError('state', { state, proposal });
  if (state !== PROPOSAL_STATE.FAILED && state !== PROPOSAL_STATE.PASSED) throw new ArgumentError('state', { state, proposal });
  if (!Object.values(PROPOSALS).includes(proposal.type)) throw new ArgumentError("Unknown type", { proposal })

  if (proposal.type === PROPOSALS.FUNDS_ALLOCATION) {
    const { data: { args: { commonId, amount, proposerId } } } = proposal as FundsAllocation
    const common = await commonsDb.get(commonId, true);

    if (state === PROPOSAL_STATE.PASSED) {
      if (common.balance < amount) {
        logger.info('Common lacks the funds required to fund passed proposal', { common, proposal, });

        await proposalsDb.update(proposal.id, {
          state: PROPOSAL_STATE.FAILED
        })

        await createEvent({
          objectId: proposal.id,
          userId: proposerId,
          type: EVENT_TYPES.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS,
        });

        return;
      }

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.PASSED,
        approvalDate: Timestamp.now()
      })

      await createEvent({
        objectId: proposal.id,
        userId: proposerId,
        type: EVENT_TYPES.FUNDING_REQUEST_ACCEPTED,
      });

      return;
    }

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED, })

    await createEvent({
      objectId: proposal.id,
      userId: proposerId,
      type: EVENT_TYPES.FUNDING_REQUEST_REJECTED,
    });

    return
  }

  if (proposal.type === PROPOSALS.MEMBER_ADMITTANCE) {
    const { data: { args: { proposerId } }, id } = proposal as MemberAdmittance

    if (state === PROPOSAL_STATE.PASSED) {

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.PASSED,
        approvalDate: Timestamp.now()
      })

      await createEvent({
        objectId: id,
        userId: proposerId,
        type: EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED,
      });

      return;
    }

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED, })

    await createEvent({
      objectId: id,
      userId: proposerId,
      type: EVENT_TYPES.REQUEST_TO_JOIN_REJECTED,
    });
    return;
  }

  if (proposal.type === PROPOSALS.ASSIGN_CIRCLE) {
    const { data: { args: { proposerId } }, id } = proposal as AssignCircle

    if (state === PROPOSAL_STATE.PASSED) {

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.PASSED,
        approvalDate: Timestamp.now()
      })

      await createEvent({
        objectId: id,
        userId: proposerId,
        type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED,
      });

      return;
    }

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED, })

    await createEvent({
      objectId: id,
      userId: proposerId,
      type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_REJECTED,
    });
    return;
  }

  if (proposal.type === PROPOSALS.REMOVE_CIRCLE) {
    const { data: { args: { proposerId } }, id } = proposal as RemoveCircle

    if (state === PROPOSAL_STATE.PASSED) {

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.PASSED,
        approvalDate: Timestamp.now()
      })

      await createEvent({
        objectId: id,
        userId: proposerId,
        type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED,
      });

      return;
    }

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED, })

    await createEvent({
      objectId: id,
      userId: proposerId,
      type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_REJECTED,
    });
    return;
  }

  if (proposal.type === PROPOSALS.CREATE_CIRCLE) {
    const { data: { args: { proposerId } }, id } = proposal as CreateCircle

    if (state === PROPOSAL_STATE.PASSED) {

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.PASSED,
        approvalDate: Timestamp.now()
      })

      await createEvent({
        objectId: id,
        userId: proposerId,
        type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED,
      });

      return;
    }

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED, })

    await createEvent({
      objectId: id,
      userId: proposerId,
      type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_REJECTED,
    });
    return;
  }

  if (proposal.type === PROPOSALS.DELETE_COMMON) {
    const { data: { args: { proposerId } }, id } = proposal as DeleteCommon

    if (state === PROPOSAL_STATE.PASSED) {

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.PASSED,
        approvalDate: Timestamp.now()
      })

      await createEvent({
        objectId: id,
        userId: proposerId,
        type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED,
      });

      return;
    }

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED, })

    await createEvent({
      objectId: id,
      userId: proposerId,
      type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_REJECTED,
    });
    return;
  }

  if (proposal.type === PROPOSALS.SURVEY) {
    if (state === PROPOSAL_STATE.PASSED) {

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.COMPLETED,
        approvalDate: Timestamp.now()
      })

      return;
    }

    await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.FAILED, })
    return;
  }

  throw new ArgumentError("Could not finalize proposal (function did not return)", { proposal, state })
};
