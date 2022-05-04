import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS'
import { UpdateVotePayload } from '../../../shared/types/UpdateVotePayload';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import { processVote } from '../../business';
import { checkVote } from './checkVote'
import { getVote } from '../../db/votes';


export const updateVote = async ({ proposalId, voteId, outcome }: UpdateVotePayload, userId: string) => {

  const vote = await getVote(voteId, proposalId)

  if (vote.voterId != userId) {
    throw new CommonError('Trying to update a vote that is not yours',
      {
        userMessage: 'Trying to update a vote that is not yours',
        statusCode: STATUS_CODES.Forbidden,
      }
    );
  }

  await checkVote(vote.proposalId, vote.voterId, PROCESS_VOTE_ACTIONS.UPDATE)

  const updatedVote = await updateVote({ proposalId, outcome, voteId }, userId);

  await processVote(vote, PROCESS_VOTE_ACTIONS.UPDATE);

  await createEvent({
    type: EVENT_TYPES.VOTE_UPDATED,
    objectId: vote.id,
    userId: vote.voterId,
  });

  return updatedVote;
};
