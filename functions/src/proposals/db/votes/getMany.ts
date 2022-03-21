import { IVote } from '../../../shared/interfaces/IVote';
import { VotesCollection } from '../';

/**
 * Returns array of all votes casted to the proposal
 *
 * @param proposalId - The ID of the proposal for witch we want to retrieve the proposals
 */
export const getAllProposalVotes = async (proposalId: string): Promise<IVote[]> =>
    (
        await VotesCollection
            .where('proposalId', '==', proposalId)
            .get()
    ).docs.map(x => x.data());
