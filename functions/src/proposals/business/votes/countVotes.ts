import { IProposal } from '../../../shared/interfaces/proposals/IProposal';
import { ICalculatedVotes } from '../../../shared/interfaces/ICalculatedVotes';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { ArgumentError } from '../../../util/errors';

/**
 * Calculates the votes for the given proposal
 *
 * @param proposal - The proposal, for which we want to calculate the votes
 *
 * @throws { ArgumentError } - If the passed proposal is with falsy value
 *
 * @returns The counted votes and the voting outcome
 */
export const countVotes = (proposal: IProposal): ICalculatedVotes => {
  if (!proposal)
    throw new ArgumentError('proposal', proposal);

  const votes: ICalculatedVotes = {
    votesAgainst: 0,
    votesFor: 0,
    votesAbstained: 0,

    outcome: null,
  };

  proposal.votes.forEach(
    (vote) => {
      switch (vote.voteOutcome) {
        case VOTE_OUTCOME.APPROVED:
          votes.votesFor += 1; break;
        case VOTE_OUTCOME.REJECTED:
          votes.votesAgainst += 1; break;
        case VOTE_OUTCOME.ABSTAINED:
          votes.votesAbstained += 1; break;
      }
    }
  );

  votes.outcome = (
    (votes.votesFor > votes.votesAgainst)
    && (votes.votesFor > 0)
  ) ? VOTE_OUTCOME.APPROVED
    : VOTE_OUTCOME.REJECTED;

  return votes;
};
