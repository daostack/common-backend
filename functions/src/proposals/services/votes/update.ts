import { merge } from 'lodash';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { createEvent } from '../../../util/db/eventDbService';
import { votesSubcollectionDb } from '../../db/votes';

interface UpdateVote { proposalId: string, outcome: VOTE_OUTCOME, voterId: string }

export const updateVote = async ({ proposalId, outcome, voterId }: UpdateVote) => {

  const vote = await votesSubcollectionDb.get({ proposalId, userId: voterId })

  const updatedVote = await votesSubcollectionDb.update({ vote: { outcome }, proposalId, voteId: vote.id });

  await createEvent({
    type: EVENT_TYPES.PROCESS_VOTE,
    objectIds: [vote.id, proposalId],
    userId: vote.voterId,
  });

  return merge(vote, updatedVote);
};
