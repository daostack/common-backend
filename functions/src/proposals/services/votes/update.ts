import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROCESS_VOTE_ACTIONS } from '../../../shared/enums/PROCESS_VOTE_ACTIONS'
import { IVote } from '../../../shared/interfaces/IVote';
import { UpdateVotePayload } from '../../../shared/types/UpdateVotePayload';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import { votesDb } from '../../db';
import { processVote } from '../../business';
import { checkVote } from './checkVote'

/**
 * Update a vote for proposal.
 *
 * @param payload - The payload from which the vote will be created
 *
 * @throws { CommonError } - If the proposal is expired
 *
 * @returns - The updated vote entity as is in the *Votes* collection
 */
export const updateVote = async (payload: UpdateVotePayload, userId: string): Promise<IVote> => {

    let vote : IVote = await votesDb.get(payload.id)

    if ( vote.voterId != userId ) {
        throw new CommonError( 'Trying to update a vote that is not yours',
          {
            userMessage: 'Trying to update a vote that is not yours',
            statusCode: STATUS_CODES.Forbidden,
          }
        );
    }

    await checkVote( vote.proposalId, vote.voterId, PROCESS_VOTE_ACTIONS.UPDATE )

    vote.outcome = payload.outcome
    
    // Update the vote in the votes collection
    vote = await votesDb.update(vote);

    // Process the vote
    await processVote(vote, PROCESS_VOTE_ACTIONS.UPDATE);

    // Emit the vote updated event
    await createEvent({
        type: EVENT_TYPES.VOTE_UPDATED,
        objectId: vote.id,
        userId: vote.voterId,
    });

    return vote;
};
