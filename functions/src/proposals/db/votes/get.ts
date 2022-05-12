import { Vote } from '../../../shared/interfaces';
import { ArgumentError, NotFoundError } from '../../../util/errors';
import { proposalsDb } from '../index';

interface GetVote {
    proposalId: string
    userId?: string
    voteId?: string
}


export const getVote = async ({ proposalId, userId, voteId }: GetVote, throws = false) => {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);
    if (!userId && !voteId) throw new ArgumentError('userId and voteId', { voteId, userId });

    let vote: Vote;

    if (voteId) vote = (await (await proposalsDb.get(proposalId)).votes.collection.doc(voteId).get()).data()
    else vote = (await (await proposalsDb.get(proposalId)).votes.collection.where('voterId', '==', userId).get()).docs[0]?.data()

    if (!vote && throws) throw new NotFoundError(`Could not find vote for user ${userId} on proposal ${proposalId}!`);

    return vote;
};
