import { firestore } from 'firebase-admin';

import { BaseEntity } from '../../../shared/interfaces';
import { Vote } from '../../../shared/interfaces/Vote';
import { proposalsDb } from '../';
import { v4 } from 'uuid';
import { ArgumentError } from '../../../util/errors';

interface AddVote {
    vote: Omit<Vote, keyof BaseEntity>,
    proposalId: string
}

export const addVote = async ({ vote, proposalId }: AddVote) => {
    if (!vote || !proposalId) throw new ArgumentError('Vote or proposalId', { vote, proposalId })

    const voteDoc: Vote = {
        id: v4(),
        createdAt: firestore.Timestamp.fromDate(new Date()),
        updatedAt: firestore.Timestamp.fromDate(new Date()),
        ...vote,
    };

    await (await proposalsDb.get(proposalId)).votes.collection.doc(voteDoc.id).set(voteDoc)

    return voteDoc;
};
