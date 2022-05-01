import { firestore } from 'firebase-admin';

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { FUNDING_REQUEST_STATE } from '../../../shared/enums/FUNDING_REQUEST_STATE';
import { PROPOSAL_FUNDING_STATE } from '../../../shared/enums/PROPOSAL_FUNDING_STATE';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import {
  countVotes,
  hasAbsoluteMajority,
  isExpired,
} from '../';
import { commonsDb } from '../../../commons/db';
import { proposalsDb } from '../../db';
import {
  ArgumentError,
  CommonError,
} from '../../../util/errors';
import { createEvent } from '../../../util/db/eventDbService';
import { PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';

/**
 * Finalizes (counts votes, changes status and more) the passed proposal
 *
 * @param proposal - The proposal to finalize
 *
 * @throws { ArgumentError } - If the proposal is with falsy value
 *
 * @returns - The finalized proposal
 */
export const finalizeProposal = async (proposal: Proposal): Promise<Proposal> => {
  if (!proposal)
    throw new ArgumentError('proposal', proposal);

  // If the proposal does not have a majority and is not expired we should not finalize it
  if (
    (!(await isExpired(proposal)))
    && !(await hasAbsoluteMajority(proposal))
  ) throw new CommonError(
    'Trying to finalize non expired proposal',
    {
      proposal,
    },
  );

  const votes = countVotes(proposal);

  // If the votes for are more than the votes against give it pass
  proposal.state = (
    (votes.votesFor > votes.votesAgainst)
    && (votes.votesFor > 0)
  ) ? 'passed'
    : 'failed';

  // Check if the proposal is accepted and for funding check if there is actually enough balance for it
  if (
    (proposal.type === PROPOSAL_TYPES.FUNDING_REQUEST)
    && (proposal.state === FUNDING_REQUEST_STATE.PASSED)
  ) {
    const common = await commonsDb.get(proposal.commonId);

    if (common.balance < proposal.fundingRequest.amount) {
      logger.info(
        'Common lacks the funds required to fund passed proposal',
        {
          common,
          proposal,
        }
      );

      // Change the state of the proposal
      proposal.state = FUNDING_REQUEST_STATE.PASSED_INSUFFICIENT_BALANCE;
      proposal.fundingState = PROPOSAL_FUNDING_STATE.IN_PROGRESS;
      proposal.approvalDate = firestore.Timestamp.now();

      await createEvent({
        objectId: proposal.id,
        userId: proposal.data.args.proposerId,
        type: EVENT_TYPES.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS,
      });
    }
  }

  logger.info(
    `Proposal finalized with ${proposal.state}`,
    {
      proposal,
    }
  );

  await proposalsDb.update(proposal);

  if (proposal.state === PROPOSAL_STATE.PASSED) {
    await createEvent({
      objectId: proposal.id,
      userId: proposal.data.args.proposerId,
      type: (proposal.type === PROPOSALS.MEMBER_ADMITTANCE)
        ? EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED
        : EVENT_TYPES.FUNDING_REQUEST_ACCEPTED,
    });
  } else if (proposal.state === PROPOSAL_STATE.FAILED) {
    await createEvent({
      objectId: proposal.id,
      userId: proposal.data.args.proposerId,
      type: (proposal.type === PROPOSALS.FUNDS_REQUEST)
        ? EVENT_TYPES.REQUEST_TO_JOIN_REJECTED
        : EVENT_TYPES.FUNDING_REQUEST_REJECTED,
    });
  }

  return proposal;
};
