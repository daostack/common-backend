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
export const getVote = async (proposalId: string, userId: string, throws = true) => {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);
    if (!userId) throw new ArgumentError('userId', userId);

    const vote = (await (await proposalsDb.get(proposalId)).votes.collection.doc(userId).get()).data()

    if (!vote && throws) throw new NotFoundError(`Could not find vote for user ${userId} on proposal ${proposalId}!`);

    return vote;
};
