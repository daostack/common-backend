import { PROPOSAL_FINAL_STATES } from '../../../shared/constants/PROPOSAL_FINAL_STATES';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS'
import { IVote } from '../../../shared/interfaces/IVote';
import { CreateVotePayload } from '../../../shared/types/CreateVotePayload';
import { isCommonMember } from '../../../commons/business';
import { commonsDb } from '../../../commons/db';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import {
    proposalsDb,
    votesDb,
} from '../../db';
import {
    finalizeProposal,
    hasVoted,
    processVote,
    isExpired,
} from '../../business';

/**
 * Cast a vote for proposal. Please note that where is no authentication check
 * being done here, so please be sure that the id of the user you
 * pass is from *authenticated* user
 *
 * @param payload - The payload from witch the vote will be created
 *
 * @throws { CommonError } - If the user is not part of the common, for witch the proposal was created
 * @throws { CommonError } - If the user has already casted a vote for this proposal
 * @throws { CommonError } - If the proposal is expired
 *
 * @returns - The created vote entity as is in the *Votes* collection
 */
export const createVote = async (payload: CreateVotePayload): Promise<IVote> => {
    const {
        proposalId,
        voterId,
        outcome,
    } = payload;

    // Get the required data
    const proposal = await proposalsDb.get(proposalId);
    const common = await commonsDb.get(proposal.commonId);

    // Check if the user is in that common
    if (!isCommonMember(common, voterId))
        throw new CommonError(
            'Cannot vote for proposals in commons that you are not member of',
            {
                statusCode: STATUS_CODES.Forbidden,
                payload,
                common,
            }
        );

    // Check if the user has voted
    if (await hasVoted(proposal, voterId))
        throw new CommonError(
            'Only one vote from one user is allowed on one proposal',
            {
                userMessage: 'You can only cast one vote per proposal',
                statusCode: STATUS_CODES.UnprocessableEntity,
                common,
                payload,
                proposal,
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
                proposal,
            }
        );
    }

    // Save the vote in the votes collection
    const vote = await votesDb.add({
        commonId: common.id,
        proposalId: proposal.id,
        voterId: voterId,
        outcome: outcome as VOTE_OUTCOME,
    });

    // Process the vote
    await processVote(vote, PROCESS_VOTE_ACTIONS.DEFAULT);

    // Emit the vote created event
    await createEvent({
        type: EVENT_TYPES.VOTE_CREATED,
        objectId: vote.id,
        userId: vote.voterId,
    });

    return vote;
};
