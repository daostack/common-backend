import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { Common } from '../../../shared/interfaces/commons/Common';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { commonsDb } from '../../../commons/db';
import { countVotes } from '../';
import { ArgumentError } from '../../../util/errors';



export const hasAbsoluteMajority = async (proposal: Proposal, common?: Common) => {
  if (!proposal) throw new ArgumentError('proposal', proposal);

  if (!common) common = await commonsDb.get(proposal.data.args.commonId);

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
