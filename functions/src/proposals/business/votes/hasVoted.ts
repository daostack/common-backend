import { Proposal } from '../../../shared/interfaces/proposals/Proposal';

/**
 * Check if the user is voter for the proposal
 *
 * @param proposal - The proposal entity
 * @param voterId - The ID of the voter that we want to verify is voter
 */
export const hasVoted = async (proposal: Proposal, voterId: string): Promise<boolean> => {
  const vote = (await proposal.votes.collection.where("voterId", "==", voterId).get()).docs[0]

  if (vote.exists) return true
  return false
}
