import { discussionMessageDb } from '../database';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IDiscussionMessage } from '../../shared/interfaces/discussions/IDiscussionMessage';
import { CreateDiscussionMessagePayload } from '../../shared/types/CreateDiscussionMessagePayload';
import { createDiscussionMessageDataValidationScheme } from '../../shared/schemas/createDiscussionMessage';

/**
 * Creates discussionMessage for the provided payload.
 *
 * @throws { ValidationError } - If there are validation errors in the payload
 * @throws { NotFoundError } - If there was no user found for the user id
 *
 * @param payload - The data from witch the common will be created
 *
 * @returns - The created common
 */
export const createDiscussionMessage = async (payload: CreateDiscussionMessagePayload): Promise<IDiscussionMessage> => {

  const validated = await createDiscussionMessageDataValidationScheme.validate(payload);

  const partial = {
    text: validated.text,
    ownerId: validated.ownerId,
    commonId: validated.commonId,
    discussionId: validated.discussionId,
    images: validated.images,
    parentId: validated.parentId,
    tags: validated.tags
  }

  const discussionMessage = await discussionMessageDb.addDiscussionMessage(partial)

  // Broadcast the discussion created event
  await createEvent({
    userId: discussionMessage.ownerId,
    type: EVENT_TYPES.MESSAGE_CREATED
  });

  return discussionMessage;
};
