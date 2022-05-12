import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { createEvent } from '../../../util/db/eventDbService';
import { addVote } from '../../db/votes';

interface CreateVote {
    voterId: string;
    outcome: VOTE_OUTCOME;
    proposalId: string;
}

export const createVote = async ({ proposalId, voterId, outcome }: CreateVote) => {
    const vote = await addVote({ vote: { outcome, voterId }, proposalId });

    await createEvent({
        type: EVENT_TYPES.PROCESS_VOTE,
        objectIds: [vote.id, proposalId],
        userId: vote.voterId
    });

    return vote;
};
