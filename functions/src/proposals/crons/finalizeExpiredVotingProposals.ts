import * as functions from 'firebase-functions';
import { VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { proposalsDb } from '../db/proposals';
import { ProposalsCollection } from '../db/proposals/ProposalsCollection';
import { genericWhere } from '../../util/db/genericWhere';
import { isExpired, finalizeVotingProposal, processVote } from '../business';
import { calculateFinalState } from '../business/proposals/calculateFinalState';
import { votesSubcollectionDb } from '../db/votes';
import { calculateTotalMembersWithVotingRights } from '../business/proposals/calculateTotalMembersWithVotingRights';
import { CalculatedVotes } from '../../shared/interfaces/governance/proposals/BaseProposal';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';

export const finalizeExpiredVotingProposalsCb = async () => {
  const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.VOTING })

  await Promise.all(proposals.map(async proposal => {
    try {
      if (await isExpired(proposal, PROPOSAL_STATE.VOTING)) {

        const votes = await votesSubcollectionDb.getMany({ proposalId: proposal.id }, false)

        const totalMembersWithVotingRight = await calculateTotalMembersWithVotingRights(proposal, proposal.data.args.commonId)

        let safeCalculatedVotes = {
          circles: {},
          weightedApproved: 0,
          weightedAbstained: 0,
          weightedRejected: 0,
          total: 0,
          abstained: 0,
          approved: 0,
          rejected: 0,
          totalMembersWithVotingRight
        }

        for await (const vote of votes) {
          const commonMember = await CommonMembersSubcollectionDb.get({ userId: vote.voterId, commonId: proposal.data.args.commonId }, true);

          safeCalculatedVotes = processVote({
            commonMemberCircles: commonMember.circles.bin,
            proposalWeights: proposal.global.weights,
            proposalVotes: safeCalculatedVotes,
            voteOutcome: vote.outcome
          }) as CalculatedVotes
        }

        const finalState = calculateFinalState({ votes: safeCalculatedVotes, global: proposal.global });

        await proposalsDb.update(proposal.id, { votes: safeCalculatedVotes })

        logger.info(`Finalizing expired proposal with ID: ${proposal.id} as ${finalState}`, { proposal });

        return await finalizeVotingProposal({ ...proposal, votes: safeCalculatedVotes }, finalState);
      }

    } catch (e) {
      logger.error("An error occured on proposal voting finalization", { proposal, error: e })
    }
  }))
}

export const finalizeExpiredVotingProposals = functions.runWith(VPC_CONNECTOR).pubsub
  .schedule('*/1 * * * *') // every 1 min
  .onRun(finalizeExpiredVotingProposalsCb);
