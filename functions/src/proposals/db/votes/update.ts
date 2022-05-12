import { firestore } from 'firebase-admin';
import { BaseEntity } from '../../../shared/interfaces';
import { Vote } from '../../../shared/interfaces/Vote';
import { ArgumentError } from '../../../util/errors';
import { proposalsDb } from '..';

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

    await (await proposalsDb.get(proposalId)).votes.collection.doc(voteId).update(voteDoc)

    return voteDoc;
};
