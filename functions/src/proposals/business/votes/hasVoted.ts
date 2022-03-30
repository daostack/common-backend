import { IProposal } from '../../../shared/interfaces/proposals/IProposal';

/**
 * Check if the user is voter for the proposal
 *
 * @param proposal - The proposal entity
 * @param voterId - The ID of the voter that we want to verify is voter
 */
export const hasVoted = async (proposal: IProposal, voterId: string): Promise<boolean> =>
  proposal.votes.some(vote => (vote.voterId === voterId));
