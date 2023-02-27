import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { proposalsDb } from '../../db/proposals';
import { votesSubcollectionDb } from '../../db/votes';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { CommonError } from '../../../util/errors';
import { validateVote } from '../../business/votes/validateVote';


interface DeleteVote {
    voterId: string
    proposalId: string
}

export const deleteVote = async ({ voterId, proposalId }: DeleteVote) => {

    const proposal = await proposalsDb.get(proposalId, true);

    await validateVote(proposal.data.args.commonId, voterId);

    const vote = await votesSubcollectionDb.get({ proposalId, userId: voterId }, true)

    if (!vote) throw new CommonError('You did not yet vote for this proposal', { voterId, proposalId });

    await votesSubcollectionDb.delete({ proposalId, voteId: vote.id })

    await createEvent({
        type: EVENT_TYPES.PROCESS_VOTE,
        objectIds: [vote.id, proposalId],
        userId: vote.voterId,
    });
};
