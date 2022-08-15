import { calculateVotesWeight } from './calculateVotesWeight';
import { countVotes } from './countVotes';
import { CalculatedVotes, Weight } from '../../../shared/interfaces/governance/proposals/BaseProposal';
import { RecursivePartial } from '../../../shared/utils/RecursivePartial';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';

interface ProcessVote {
  commonMemberCircles: number
  proposalWeights: Weight[],
  proposalVotes: RecursivePartial<CalculatedVotes>,
  voteOutcome: VOTE_OUTCOME
}

/**
 * Increments counter according to outcome, and recalculates weights accordingly.
 * returns an updated CalculatedVotes.
 */
export const processVote = ({
  commonMemberCircles,
  proposalWeights,
  proposalVotes,
  voteOutcome
}: ProcessVote) => {

  try {
    const countedVotes = countVotes({
      commonMemberCircles,
      proposalWeights,
      proposalVotes,
      voteOutcome
    })

    return calculateVotesWeight(proposalWeights, countedVotes)

  } catch (err) {
    logger.error('An error occurred while proccessing a vote', err);
  }
};
