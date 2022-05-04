import { isCommonMember } from '../../../commons/business';
import { IVote } from '../../../shared/interfaces/IVote';
import { DiscardVotePayload } from '../../../shared/types/DiscardVotePayload';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS';
import { proposalsDb } from '../../db';
import { commonsDb } from '../../../commons/db';
import { db } from '../../../settings';
import {
    processVote,
    finalizeProposal,
    isExpired,
} from '../../business';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';

/**
 * Discard a vote for the proposal. Please note that where is no authentication check
 * being done here, so please be sure that the id of the user you
 * pass is from *authenticated* user
 *
 * @param payload - The payload to determine which vote to delete
 *
 * @throws { CommonError } - If the user is not part of the common, for which the proposal was created
 * @throws { CommonError } - If the user has already casted a vote for this proposal
 * @throws { CommonError } - If the proposal is expired
 *
 * @returns - The created vote entity as is in the *Votes* collection
 */
export const deleteVote = async (payload: DiscardVotePayload): Promise<IVote> => {
    const {
        proposalId,
        voterId,
    } = payload;

    const proposal = await proposalsDb.get(proposalId);
    const common = await commonsDb.get(proposal.data.args.commonId);

    // Check if the user is in that common
    if (!isCommonMember(proposal.data.args.commonId, voterId))
        throw new CommonError(
            'Cannot delete for proposals in commons that you are not member of',
            {
                statusCode: STATUS_CODES.Forbidden,
                payload,
                common,
            }
        );

    // Check if the proposal is expired
    if (await isExpired(proposal)) {
        // If the proposal is not in final state finalize it
        if (PROPOSAL_STATE.COUNTDOWN) await finalizeProposal(proposal, PROPOSAL_STATE.FAILED);

        throw new CommonError(
            'Vote was tried to be discarded on expired proposal',
            {
                userMessage: 'Cannot discard vote on expired proposals!',
                statusCode: STATUS_CODES.UnprocessableEntity,
                proposal,
            }
        );
    }

    // Fetch my current vote (from main votes collection)
    const votesData = (
        await db.collection(COLLECTIONS.Votes)
            .where('proposalId', '==', proposal.id)
            .where('voterId', '==', voterId)
            .get()
    ).docs.map(x => x.data());

    if (votesData.length < 1)
        throw new CommonError(
            'You did not yet vote for this proposal',
            {
                userMessage: 'You did not yet vote for this proposal',
                statusCode: STATUS_CODES.UnprocessableEntity,
                common,
                payload,
                proposal,
            }
        );

    const voteData = votesData[0];

    const vote: IVote = {
        id: voteData.id,
        voterId: voteData.voterId,
        proposalId: voteData.proposalId,
        commonId: voteData.commonId,
        outcome: voteData.outcome,
        createdAt: voteData.createdAt,
        updatedAt: voteData.updatedAt,
    };

    // delete vote from main votes collection
    await db.collection(COLLECTIONS.Votes).doc(vote.id).delete();

    // delete vote from proposal votes array, and process
    await processVote(vote, PROCESS_VOTE_ACTIONS.DELETE);

    // Emit the vote deleted event
    await createEvent({
        type: EVENT_TYPES.VOTE_DELETED,
        objectId: vote.id,
        userId: vote.voterId,
    });

    // Return the created vote document
    return vote;
};
