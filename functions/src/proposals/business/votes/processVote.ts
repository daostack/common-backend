import { db } from '../../../util';
import { proposalsDb } from '../../db';
import { commonsDb } from '../../../commons/db';
import { finalizeProposal, countVotes, hasAbsoluteMajority } from '../';
import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { IVote } from '../../../shared/interfaces/IVote';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS';

export const processVote = async (vote: IVote, action: PROCESS_VOTE_ACTIONS): Promise<void> => {
  try {
    const updatedProposal = await db.runTransaction(
      async (transaction) => {
        let proposal = await proposalsDb.transactional.get(transaction, vote.proposalId);

        const votesBefore = countVotes(proposal);

        if (action === PROCESS_VOTE_ACTIONS.DELETE || action === PROCESS_VOTE_ACTIONS.UPDATE) {
          proposal.votes = proposal.votes.filter(x => x.voterId != vote.voterId);
        }
        if (action === PROCESS_VOTE_ACTIONS.DEFAULT || action === PROCESS_VOTE_ACTIONS.UPDATE) {
          // Update the votes in the proposal document
          proposal.votes.push(
            {
              voteId: vote.id,
              voterId: vote.voterId,
              voteOutcome: vote.outcome,
            }
          );
        };

        // After the integrity is verified update the votesFor and votesAgainst
        const currentVoteCount = countVotes(proposal);

        proposal.votes.for = currentVoteCount.votesFor;
        proposal.votes.against = currentVoteCount.votesAgainst;
        proposal.votes.abstained = currentVoteCount.votesAbstained;

        // Check for a vote flip (but not on the first vote)
        if (
          (votesBefore.outcome !== currentVoteCount.outcome)
          && (proposal.votes.length > 1)
        ) {
          logger.info(`A vote flip occurred after vote ${vote.id}`);
        }

        // Save all changes to the database
        proposal = (await proposalsDb.transactional.update(transaction, proposal.id, proposalUpdate)) as Proposal;

        // Return the snapshot of the common and the proposal
        return proposal;
      }
    );

    const common = await commonsDb.get(vote.commonId);

    // After the vote is done processing check if there is absolute majority and if there is
    // finalize the proposal
    if (await hasAbsoluteMajority(updatedProposal, common)) {
      logger.info(`After vote (${vote.id}) proposal (${updatedProposal.id}) has majority. Finalizing.`);

      await finalizeProposal(updatedProposal);
    }
  } catch (err) {
    logger.error(
      'An error occurred while doing the process vote transaction',
      {
        error: err,
      }
    );
  }
};
