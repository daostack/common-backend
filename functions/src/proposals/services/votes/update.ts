import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS'
import { UpdateVotePayload } from '../../../shared/types/UpdateVotePayload';
import { createEvent } from '../../../util/db/eventDbService';
import { processVote } from '../../business';
import { checkVote } from './checkVote'
import { getVote } from '../../db/votes';


export const updateVote = async ({ proposalId, outcome }: UpdateVotePayload, userId: string) => {

  const vote = await getVote(proposalId, userId)

  await checkVote(proposalId, vote.voterId)

  const updatedVote = await updateVote({ proposalId, outcome }, userId);

  await processVote(vote, PROCESS_VOTE_ACTIONS.UPDATE);

  await createEvent({
    type: EVENT_TYPES.VOTE_UPDATED,
    objectId: vote.id,
    userId: vote.voterId,
  });

  return updatedVote;
};
