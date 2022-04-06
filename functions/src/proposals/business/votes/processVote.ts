import { db } from '../../../util';
import { proposalsDb } from '../../db';
import { commonsDb } from '../../../commons/db';
import {
  finalizeProposal,
  countVotes,
  hasAbsoluteMajority,
  isInQuietEnding,
} from '../';
import { IProposal } from '../../../shared/interfaces/proposals/IProposal';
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

        proposal.votesFor = currentVoteCount.votesFor;
        proposal.votesAgainst = currentVoteCount.votesAgainst;
        proposal.votesAbstained = currentVoteCount.votesAbstained;

        // Check for a vote flip (but not on the first vote)
        if (
          (votesBefore.outcome !== currentVoteCount.outcome)
          && (proposal.votes.length > 1)
        ) {
          logger.info(`A vote flip occurred after vote ${vote.id}`);

          // If the proposal is in the quiet ending stage and
          // there was a vote flip extend the countdown
          if (isInQuietEnding(proposal)) {
            logger.info(
              `Extending the countdown period of proposal (${proposal.id}) 
              because there was a vote flip during the quiet ending period.`
            );

            proposal.countdownPeriod += proposal.quietEndingPeriod;
          }
        }

        // Save all changes to the database
        proposal = (await proposalsDb.transactional.update(transaction, proposal)) as IProposal;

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
