import { ArgumentError, NotFoundError } from '../../../util/errors';
import { proposalsDb } from '../index';

/**
 * Gets vote by id
 *
 * @param voteId - The ID of the vote, that you want to find
 *
 * @throws { ArgumentError } - If the voteId param is with falsy value
 * @throws { NotFoundError } - If the vote is not found
 *
 * @returns - The found vote
 */
export const getVote = async (voteId: string, proposalId: string) => {
    if (!voteId) throw new ArgumentError('voteId', voteId);
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const vote = (await (await proposalsDb.get(proposalId)).votes.collection.doc(voteId).get()).data()

    if (!vote) throw new NotFoundError(voteId, 'vote');

    return vote;
};
