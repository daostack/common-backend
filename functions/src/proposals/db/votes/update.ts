import { firestore } from 'firebase-admin';
import { IVote } from '../../../shared/interfaces/IVote';
import { VotesCollection } from '../';

/**
 * Creates a vote document and saves it in the database
 *
 * @param vote - the vote object, from witch the document will be constructed
 */
 
export const updateVote = async ( vote: IVote ): Promise<IVote> => {
    const voteDoc = {
        ...vote,
        updatedAt: firestore.Timestamp.fromDate(new Date()),
    };

    await VotesCollection
        .doc(voteDoc.id)
        .update(voteDoc);

    return voteDoc;
};
