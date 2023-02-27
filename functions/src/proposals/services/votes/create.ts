import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { votesSubcollectionDb } from "../../db/votes"

interface CreateVote {
    voterId: string;
    outcome: VOTE_OUTCOME;
    proposalId: string;
    commonId: string
}

export const createVote = async ({ proposalId, voterId, outcome, commonId }: CreateVote) => {
    const vote = await votesSubcollectionDb.add({ vote: { outcome, voterId, proposalId, commonId } });

    await createEvent({
        type: EVENT_TYPES.PROCESS_VOTE,
        objectIds: [vote.id, proposalId],
        userId: vote.voterId
    });

    return vote;
};
