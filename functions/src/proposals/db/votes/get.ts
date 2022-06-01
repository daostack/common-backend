import { firestore } from 'firebase-admin';
import { Vote } from '../../../shared/interfaces';
import { ArgumentError, NotFoundError } from '../../../util/errors';
import { VotesSubcollection } from "../votes/"

interface GetVote {
    proposalId: string
    userId?: string
    voteId?: string
}


export const getVote = async ({ proposalId, userId, voteId }: GetVote, throws = false) => {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);
    if (!userId && !voteId) throw new ArgumentError('userId and voteId', { voteId, userId });

    let vote: Vote;

    if (voteId) vote = (await VotesSubcollection(proposalId).doc(voteId).get()).data()
    else vote = (await VotesSubcollection(proposalId).where('voterId', '==', userId).get()).docs[0]?.data()

    if (!vote && throws) throw new NotFoundError(`Could not find vote for user ${userId} on proposal ${proposalId}!`);

    return vote;
};

interface GetVoteTransactional {
    transaction: firestore.Transaction,
    voteId: string
    proposalId: string
}

export const getVoteTransactional = async ({ transaction, voteId, proposalId }: GetVoteTransactional, throws = false) => {
    if (!voteId) throw new ArgumentError('voteId', voteId);

    const vote = (await transaction.get(VotesSubcollection(proposalId).doc(voteId))).data();

    if (!vote && throws) throw new NotFoundError(voteId, 'vote');

    return vote;
};
