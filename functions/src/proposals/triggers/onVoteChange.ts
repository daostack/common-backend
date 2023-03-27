import { Timestamp } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { commonsDb } from '../../commons/db/common';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { CalculatedVotes } from '../../shared/interfaces/governance/proposals/BaseProposal';
import { CommonError } from '../../util/errors';
import { processVote } from '../business';
import { proposalsDb } from '../db/proposals';
import { votesSubcollectionDb } from '../db/votes';
import { generateCirclesDataForCommonMember } from '../../commons/business/generateCirclesDataForCommonMember';
import { governanceDb } from '../../governance/db';
import { commonFeedDb } from '../../commons/db/commonFeed';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

/**
 * A vote that is not included in the proposal votes calculation was added.
 * When a vote changes, it is deleted and re-created.
 */
export const onVoteChange = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, _context) => {
    const event = eventSnap.data() as IEvent;

    if (event.type === EVENT_TYPES.PROCESS_VOTE) {
      if (event.objectIds?.length) {
        const [voteId, proposalId] = event.objectIds;

        try {
          await runWithTransactionManager(async (payload: {voteId: string, proposalId: string}, manager) => {
            const {voteId, proposalId} = payload;
            const proposal = await proposalsDb.get(proposalId, true, manager);

            if (proposal.state !== PROPOSAL_STATE.VOTING) throw new CommonError("Unable to process vote for finalized proposal", { voteId, proposalId })

            const vote = await votesSubcollectionDb.get({ proposalId, voteId }, true, manager);
            const common = await commonsDb.get(proposal.data.args.commonId, true, manager);
            const governance = await governanceDb.get({ commonId: proposal.data.args.commonId }, true, manager);

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: vote.voterId, commonId: common.id }, true, manager);

            const circlesData = generateCirclesDataForCommonMember(governance.circles, commonMember.circleIds)

            if (!vote.outcome) return

            const votes = processVote({
              commonMemberCircles: circlesData.circles.bin,
              proposalWeights: proposal.global.weights,
              proposalVotes: proposal.votes,
              voteOutcome: vote.outcome
            }) as CalculatedVotes

            if (votes.total === proposal.votes.totalMembersWithVotingRight) {
              logger.notice('All potential voters voted, setting voting duration to end now', { proposal })
              return await proposalsDb.update(
                proposal.id,
                {
                  data: { votingExpiresOn: Timestamp.now() },
                  votes
                },
                manager
              )
            }

            const proposalUpdate = await proposalsDb.update(proposal.id, { votes }, manager)

            try {
              await commonFeedDb.update({ updatedAt: proposalUpdate.updatedAt }, proposal.id, proposal.data.args.commonId, false, manager)
            } catch (e) {
              logger.notice('could not update common feed object on vote update', { proposal })
            }
          }, {voteId, proposalId})

        } catch (err) {
          logger.error('An error occurred while doing the process vote transaction', err);
        }
      }
    }
  });
