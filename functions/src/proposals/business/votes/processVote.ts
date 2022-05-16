import { proposalsDb } from '../../db';
import { votesSubcollectionDb } from '../../db/votes';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { CommonError } from '../../../util/errors';
import { commonsDb } from '../../../commons/db';
import { CommonMembersSubcollection } from '../../../commons/db/commonMembers';
import { countVotes } from './countVotes';

interface ProcessVote {
  voteId: string
  proposalId: string
}

export const processVote = async ({ voteId, proposalId }: ProcessVote) => {
  try {
    const proposal = await proposalsDb.get(proposalId, true);

    if (proposal.state !== PROPOSAL_STATE.COUNTDOWN) throw new CommonError("Unable to process vote for finalized proposal", { voteId, proposalId })

    const vote = await votesSubcollectionDb.get({ proposalId, voteId }, true);
    const common = await commonsDb.get(proposal.data.args.commonId);

    const commonMember = (await CommonMembersSubcollection(common.id).doc(vote.voterId).get()).data()

    let circleVotedWith: string

    proposal.global.weights.find(({ circles }) => circles.find(circle => {
      if (commonMember.circles[circle]) {
        circleVotedWith = circle;
        return true
      }
    }))

    const prevCircleOutcomeCount = proposal.votes.circles?.[circleVotedWith]?.[vote.outcome];
    const prevTotalVoteCount = proposal.votes.totalVotes;

    await proposalsDb.update(
      proposalId,
      {
        votes: {
          circles: {
            [circleVotedWith]: {
              [vote.outcome]: prevCircleOutcomeCount ? prevCircleOutcomeCount + 1 : 1
            }
          },
          totalVotes: prevTotalVoteCount + 1
        }

      }
    );

    await countVotes(proposalId)

  } catch (err) {
    logger.error('An error occurred while doing the process vote transaction', err);
  }
};
