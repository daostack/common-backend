import { PROPOSAL_FINAL_STATES } from '../../../shared/constants/PROPOSAL_FINAL_STATES';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { isCommonMember } from '../../../commons/business';
import { commonsDb } from '../../../commons/db';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db';
import { finalizeProposal, hasVoted, isExpired } from '../../business';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS'

/**
 * Check before voting or updating a vote
 *
 * @param payload - The payload from which the vote's proposal will be checked
 *
 * @throws { CommonError } - If the user is not part of the common, for witch the proposal was created
 * @throws { CommonError } - If the user has already casted a vote for this proposal
 * @throws { CommonError } - If the proposal is expired
 *
 * @returns - nothing, just throws errors when there are problems.
 */

export const checkVote = async (proposalId, voterId, voteAction): Promise<void> => {

    // Get the required data
    const proposal = await proposalsDb.get(proposalId);
    const common = await commonsDb.get(proposal.commonId);

    // Check if the user is in that common
    if (!isCommonMember(common, voterId))
        throw new CommonError(
            'Cannot vote for proposals in commons that you are not member of',
            {
                statusCode: STATUS_CODES.Forbidden,
            }
        );

    // Check if the user has voted
    if ( voteAction == PROCESS_VOTE_ACTIONS.DEFAULT && await hasVoted(proposal, voterId) )
        throw new CommonError(
            'Only one vote from one user is allowed on one proposal',
            {
                userMessage: 'You can only cast one vote per proposal',
                statusCode: STATUS_CODES.UnprocessableEntity,
            }
        );

    // Check if the proposal is expired
    if (await isExpired(proposal)) {
        // If the proposal is not in final state finalize it
        if (!PROPOSAL_FINAL_STATES.includes(proposal.state))
            await finalizeProposal(proposal);

        throw new CommonError(
            'Vote was tried to be cast on expired proposal',
            {
                userMessage: 'Cannot vote on expired proposals!',
                statusCode: STATUS_CODES.UnprocessableEntity,
            }
        );
    }

    return;
};
