import { IProposal } from '../../../shared/interfaces/proposals/IProposal';
import { ICommon } from '../../../shared/interfaces/commons/ICommon';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { commonsDb } from '../../../commons/db';
import { countVotes } from '../';
import { ArgumentError } from '../../../util/errors';

/**
 * Checks if the proposal has majority for any of the vote options
 *
 * @param proposal - The proposal that we want to check for majority
 * @param common - The common, in witch the proposal is created *Optional*
 *
 * @throws { ArgumentError } - If the passed proposal is with falsy value
 *
 * @returns - Boolean specifying if the proposal has majority in either of the votes
 */
export const hasAbsoluteMajority = async (proposal: IProposal, common?: ICommon): Promise<boolean> => {
  if (!proposal)
    throw new ArgumentError('proposal', proposal);

  if (!common)
    common = await commonsDb.get(proposal.commonId);

  const votes = countVotes(proposal);

  const notAbstainedMembers = common.members.filter(
    member => {
      const memberVote = proposal.votes.find(vote => vote.voterId === member.userId);

      if (
        !memberVote
        || (memberVote.voteOutcome !== VOTE_OUTCOME.ABSTAINED)
      ) return true;

      return false;
    }
  );

  const votesNeededForMajority = Math.floor(notAbstainedMembers.length / 2) + 1;

  return (votes.votesAgainst >= votesNeededForMajority) || (votes.votesFor >= votesNeededForMajority);
};
