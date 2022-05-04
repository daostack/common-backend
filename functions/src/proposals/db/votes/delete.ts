
import { ArgumentError } from '../../../util/errors';
import { proposalsDb } from '../';

/**
 * does not remove the vote outcome from the proposal itself.
*/
export const deleteVote = async (voteId: string, proposalId: string) => {
    if (!voteId) throw new ArgumentError('voteId', voteId);
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    logger.notice(`Deleting vote with ID: ${voteId}`, { voteId, proposalId });

    await (await proposalsDb.get(proposalId)).votes.collection.doc(voteId).delete()
};
