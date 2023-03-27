import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { Vote } from '../../../shared/interfaces';
import { ArgumentError, CommonError } from '../../../util/errors';
import { VotesSubcollection } from "../votes/VotesSubcollection"

interface GetVote {
    proposalId: string
    userId?: string
    voteId?: string
}


async function getVote(payload: GetVote, throws: true, manager?: TransactionManager): Promise<Vote | never>;
async function getVote(payload: GetVote, throws: false, manager?: TransactionManager): Promise<Vote | undefined>;
async function getVote(payload: GetVote, throws: boolean, manager?: TransactionManager) {

    const { proposalId, userId, voteId } = payload;

    if (!proposalId) throw new ArgumentError('proposalId', proposalId);
    if (!userId && !voteId) throw new ArgumentError('userId and voteId', { voteId, userId });

    let vote;

    if (voteId) {
        vote = manager ? 
            (await manager.get(VotesSubcollection(proposalId).doc(voteId))).data() : 
            (await VotesSubcollection(proposalId).doc(voteId).get()).data()}
    else {
        vote = manager ? 
            (await manager.query(VotesSubcollection(proposalId).where('voterId', '==', userId))).docs[0]?.data():
            (await VotesSubcollection(proposalId).where('voterId', '==', userId).get()).docs[0]?.data()
    }


    if (throws === true) {
        if (vote) return vote as Vote
        else throw new CommonError('Vote not found', payload);
    };

    return vote;
}

export { getVote }