import { firestore } from 'firebase-admin';
import { BaseEntity } from '../../../shared/interfaces';
import { Vote } from '../../../shared/interfaces/Vote';
import { ArgumentError } from '../../../util/errors';
import { VotesSubcollection } from "../votes/VotesSubcollection"

interface UpdateVote {
    vote: Partial<Omit<Vote, keyof BaseEntity>>
    voteId: string
    proposalId: string
}


export const updateVote = async ({ vote, voteId, proposalId }: UpdateVote) => {
    if (!vote) throw new ArgumentError('vote', vote);
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const voteDoc = {
        ...vote,
        updatedAt: firestore.Timestamp.fromDate(new Date()),
    };

    await VotesSubcollection(proposalId).doc(voteId).update(voteDoc)

    return voteDoc;
};

interface UpdateVoteTransactional {
    vote: Partial<Omit<Vote, keyof BaseEntity>>
    voteId: string
    proposalId: string
    transaction: firestore.Transaction
}

export const updateVoteTransactional = async (payload: UpdateVoteTransactional) => {

    const { transaction, vote, voteId, proposalId } = payload

    if (!vote) throw new ArgumentError('vote', vote);
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);
    if (!transaction) throw new ArgumentError('transaction', voteId)

    const voteDoc = {
        ...vote,
        updatedAt: firestore.Timestamp.fromDate(new Date()),
    };

    transaction.update(VotesSubcollection(proposalId).doc(voteId), voteDoc)

    return voteDoc;
};
