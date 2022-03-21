import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';

import { BaseEntity } from '../../../shared/types/BaseEntity';
import { IVote } from '../../../shared/interfaces/IVote';
import { VotesCollection } from '../';

/**
 * Creates a vote document and saves it in the database
 *
 * @param vote - the vote object, from witch the document will be constructed
 */
export const addVote = async (vote: Omit<IVote, BaseEntity>): Promise<IVote> => {
    const voteDoc: IVote = {
        id: v4(),

        createdAt: firestore.Timestamp.fromDate(new Date()),
        updatedAt: firestore.Timestamp.fromDate(new Date()),

        ...vote,
    };

    if (process.env.NODE_ENV === 'test')
        voteDoc['testCreated'] = true;

    await VotesCollection
        .doc(voteDoc.id)
        .set(voteDoc);

    return voteDoc;
};
