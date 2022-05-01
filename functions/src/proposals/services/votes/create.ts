import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS'
import { IVote } from '../../../shared/interfaces/IVote';
import { CreateVotePayload } from '../../../shared/types/CreateVotePayload';
import { commonsDb } from '../../../commons/db';
import { createEvent } from '../../../util/db/eventDbService';
import { checkVote } from './checkVote'
import { proposalsDb, votesDb } from '../../db';
import { processVote } from '../../business';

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
    const common = await commonsDb.get(proposal.data.args.commonId);

    await checkVote(proposal.id, voterId, PROCESS_VOTE_ACTIONS.DEFAULT)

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
