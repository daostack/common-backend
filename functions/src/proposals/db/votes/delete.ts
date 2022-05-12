
import { ArgumentError } from '../../../util/errors';
import { proposalsDb } from '../';

interface DeleteVote {
    voteId?: string
    userId?: string
    proposalId: string
}

export const deleteVote = async ({ voteId, userId, proposalId }: DeleteVote) => {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);
    if (!userId && !voteId) throw new ArgumentError('userId or voteId', { voteId, userId });

    logger.notice(`Deleting vote with ID: ${voteId}`, { voteId, proposalId });

    if (voteId) (await (await proposalsDb.get(proposalId)).votes.collection.doc(voteId).get()).ref.delete()
    else (await (await proposalsDb.get(proposalId)).votes.collection.where('voterId', '==', userId).get()).docs[0]?.ref.delete()
};
