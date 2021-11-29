import { IVoteEntity, VoteOutcome } from 'types';
import * as yup from 'yup';

import { isCommonMember } from '../../../common/business';
import { commonDb } from '../../../common/database';
import { ProposalFinalStates, StatusCodes } from '../../../constants';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { proposalDb, voteDb } from '../../database';
import { finalizeProposal } from '../finalizeProposal';
import { isExpired } from '../isExpired';
import { processVote } from './processVotes';
import { db } from '../../../settings';

const discardVoteValidationScheme = yup.object({
  voterId: yup.string()
    .required(),

  proposalId: yup.string()
    .required()
    .uuid()    
});

type DiscardVotePayload = yup.InferType<typeof discardVoteValidationScheme>;

/**
 * Discard a vote for proposal. Please note that where is no authentication check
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
export const discardVote = async (payload: DiscardVotePayload): Promise<IVoteEntity> => {
  // Validate the data
  await validate(payload, discardVoteValidationScheme);

  // Get the required data
  const proposal = await proposalDb.getProposal(payload.proposalId);
  const common = await commonDb.get(proposal.commonId);

  // Check if the user is in that common
  if (!isCommonMember(common, payload.voterId)) {
    throw new CommonError('Cannot vote for proposals in commons that you are not member of', {
      statusCode: StatusCodes.Forbidden,
      payload,
      common
    });
  }

  // Check if the proposal is expired
  if (await isExpired(proposal)) {
    // If the proposal is not in final state finalize it
    if (!ProposalFinalStates.includes(proposal.state)) {
      await finalizeProposal(proposal);
    }
    throw new CommonError('Vote was tried to be discarded on expired proposal', {
      userMessage: 'Cannot discard vote on expired proposals!',
      statusCode: StatusCodes.UnprocessableEntity,
      proposal
    });
  }
  
  // Fetch my current vote (from main votes collection)
  const votes = await db.collection('votes')
    .where('proposalId', '==', proposal.id)
    .where('voterId', '==', payload.voterId)
    .get()
  const votesData = votes.docs.map(x => x.data());

  if (votesData.length < 1) {
    throw new CommonError('You did not yet vote for this proposal', {
      userMessage: 'You did not yet vote for this proposal',
      statusCode: StatusCodes.UnprocessableEntity,
      common,
      payload,
      proposal
      });
  }

  const voteData = votesData[0];
  const vote: IVoteEntity = {
    id: voteData.id,
    voterId: voteData.voterId,
    proposalId: voteData.proposalId,
    commonId: voteData.commonId,
    outcome: voteData.outcome,
    createdAt: voteData.createdAt,
    updatedAt: voteData.updatedAt,
  }
 
  // delete vote from main votes collection
  await db.collection('votes').doc(vote.id).delete();
  
  // delete vote from proposal votes array, and process
  await processVote(vote, 'delete');

  // Emit the vote created event
  await createEvent({
    type: EVENT_TYPES.VOTE_DELETED,
    objectId: vote.id,
    userId: vote.voterId
  });

  // Return the created vote document
  return vote;
};
