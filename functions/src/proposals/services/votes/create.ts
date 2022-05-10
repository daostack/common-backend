import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS'
import { IVote } from '../../../shared/interfaces/IVote';
import { CreateVotePayload } from '../../../shared/types/CreateVotePayload';
import { createEvent } from '../../../util/db/eventDbService';
import { checkVote } from './checkVote'
import { proposalsDb } from '../../db';
import { processVote } from '../../business';
import { addVote } from '../../db/votes';


export const createVote = async (payload: CreateVotePayload): Promise<IVote> => {
    const { proposalId, voterId, outcome } = payload;

    const proposal = await proposalsDb.get(proposalId);

    await checkVote(proposal.id, voterId)

    const vote = await addVote({ voterId, outcome }, proposal.id);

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
