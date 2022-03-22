import { IProposal } from '../../../shared/interfaces/proposals/IProposal';
import {
  proposalsDb,
  votesDb,
} from '../../db';

/**
 * Tries to delete the proposal from the database and all it's related entities
 *
 * @param proposal - The proposal to delete
 */
export const deleteProposal = async (proposal: IProposal): Promise<void> => {
  // Find and delete all votes that this proposal owns
  const deleteProposalVotesPromiseArr: Promise<any>[] = [];
  const votes = await votesDb.getMany(proposal.id);

  votes.forEach(
    vote =>
      deleteProposalVotesPromiseArr.push(votesDb.delete(vote.id))
  );

  await Promise.all(deleteProposalVotesPromiseArr);

  // Delete the proposal
  await proposalsDb.delete(proposal.id);

  logger.info(
    'Successfully deleted proposal and related votes',
    {
      proposal,
      votes,
    },
  );
};
