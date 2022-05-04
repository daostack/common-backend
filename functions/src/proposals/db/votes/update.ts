import { firestore } from 'firebase-admin';
import { BaseEntity } from '../../../shared/interfaces';
import { IVote } from '../../../shared/interfaces/IVote';
import { ArgumentError } from '../../../util/errors';
import { proposalsDb } from '..';

/**
 * Creates a vote document and saves it in the database
 *
 * @param vote - the vote object, from witch the document will be constructed
 */

export const updateVote = async (vote: Partial<Omit<IVote, keyof BaseEntity>>, voteId: string, proposalId: string) => {
    if (!vote) throw new ArgumentError('vote', vote);
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const voteDoc = {
        ...vote,
        updatedAt: firestore.Timestamp.fromDate(new Date()),
    };

    await (await proposalsDb.get(proposalId)).votes.collection.doc(voteId).update(voteDoc)

    return voteDoc;
};
