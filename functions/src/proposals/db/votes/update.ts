import { Timestamp } from 'firebase-admin/firestore';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { BaseEntity } from '../../../shared/interfaces';
import { Vote } from '../../../shared/interfaces/Vote';
import { ArgumentError } from '../../../util/errors';
import { VotesSubcollection } from "../votes/VotesSubcollection"

interface UpdateVote {
    vote: Partial<Omit<Vote, keyof BaseEntity>>
    voteId: string
    proposalId: string
}


export const updateVote = async ({ vote, voteId, proposalId }: UpdateVote, manager?: TransactionManager) => {
    if (!vote) throw new ArgumentError('vote', vote);
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const voteDoc = {
        ...vote,
        updatedAt: Timestamp.fromDate(new Date()),
    };

    if (manager) {
        await manager.update(VotesSubcollection(proposalId).doc(voteId), voteDoc)
    } else {
        await VotesSubcollection(proposalId).doc(voteId).update(voteDoc)
    }

    return voteDoc;
};