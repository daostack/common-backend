import { firestore } from 'firebase-admin';

import { BaseEntity } from '../../../shared/interfaces';
import { IVote } from '../../../shared/interfaces/IVote';
import { proposalsDb } from '../';
import { v4 } from 'uuid';

/**
 * Creates a vote document and saves it in the database
 *
 * @param vote - the vote object, from witch the document will be constructed
 */
export const addVote = async (vote: Omit<IVote, keyof BaseEntity>, proposalId: string): Promise<IVote> => {
    const voteDoc = {
        id: v4(),
        createdAt: firestore.Timestamp.fromDate(new Date()),
        updatedAt: firestore.Timestamp.fromDate(new Date()),
        ...vote,
    };

    await (await proposalsDb.get(proposalId)).votes.collection.doc(voteDoc.id).set(voteDoc)

    return voteDoc;
};
