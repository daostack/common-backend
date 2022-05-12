import { db } from '../../../util';
import { proposalsDb } from '../../db';
import { commonsDb } from '../../../commons/db';
import { finalizeProposal, countVotes, hasAbsoluteMajority } from '../';
import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';

export const processVote = async (voteId: string, proposalId: string): Promise<void> => {
  try {
    const updatedProposal = await db.runTransaction(
      async (transaction) => {
        let proposal = await proposalsDb.transactional.get(transaction, proposalId);

        const votesBefore = countVotes(proposal);

        // After the integrity is verified update the votesFor and votesAgainst
        const currentVoteCount = countVotes(proposal);

        proposal.votes.for = currentVoteCount.votesFor;
        proposal.votes.against = currentVoteCount.votesAgainst;
        proposal.votes.abstained = currentVoteCount.votesAbstained;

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

      await finalizeProposal(updatedProposal, PROPOSAL_STATE.PASSED);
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
