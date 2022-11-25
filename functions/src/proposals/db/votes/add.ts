import { Timestamp } from 'firebase-admin/firestore';

import { BaseEntity } from '../../../shared/interfaces';
import { Vote } from '../../../shared/interfaces/Vote';
import { v4 } from 'uuid';
import { ArgumentError } from '../../../util/errors';
import { VotesSubcollection } from "../votes/VotesSubcollection"

interface AddVote {
    vote: Omit<Vote, keyof BaseEntity>
}

export const addVote = async ({ vote }: AddVote) => {
    if (!vote || !vote.proposalId || !vote.commonId || !vote.outcome) throw new ArgumentError('Vote', { vote })

    const voteDoc: Vote = {
        id: v4(),
        createdAt: Timestamp.fromDate(new Date()),
        updatedAt: Timestamp.fromDate(new Date()),
        ...vote,
    };

    await VotesSubcollection(vote.proposalId).doc(voteDoc.id).set(voteDoc)

    return voteDoc;
};
