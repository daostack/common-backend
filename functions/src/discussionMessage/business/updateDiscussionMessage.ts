import { discussionMessageDb } from '../database';
import { ArgumentError, CommonError } from '../../util/errors';
import { updateDiscussionMessageDataValidationScheme } from '../../shared/schemas/updateDiscussionMessage';
import { UpdateDiscussionMessagePayload } from '../../shared/types/UpdateDiscussionMessagePayload';

export const updateDiscussionMessage = async (discussionMessageId: string, payload: UpdateDiscussionMessagePayload) => {

  if (!discussionMessageId) throw new ArgumentError("discussionMessageId", discussionMessageId)

  const validatedPayload = await updateDiscussionMessageDataValidationScheme.validate(payload);

  const curr = await discussionMessageDb.getDiscussionMessage(discussionMessageId)

  if (!curr) throw new CommonError('You cannot update this discussion message', { message: curr, validatedPayload });


  const discussionMessage = {
    ...curr,
    text: validatedPayload.text,
    images: validatedPayload.images,
    tags: validatedPayload.tags
  }

  return discussionMessageDb.updateDiscussionMessage(discussionMessageId, discussionMessage)

};
