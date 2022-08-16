import { discussionDb } from '../database';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IDiscussion } from '../../shared/interfaces/discussions/IDiscussion';
import { CreateDiscussionPayload } from '../../shared/types/CreateDiscussionPayload';
import { createDiscussionDataValidationScheme } from '../../shared/schemas/createDiscussion';

/**
 * Creates discussion for the provided payload.
 *
 * @throws { ValidationError } - If there are validation errors in the payload
 * @throws { NotFoundError } - If there was no user found for the user id
 *
 * @param payload - The data from witch the discussion will be created
 *
 * @returns - The created common
 */
export const createDiscussion = async (payload: CreateDiscussionPayload): Promise<IDiscussion> => {

  const validated = await createDiscussionDataValidationScheme.validate(payload);

  const dicsussionPayload = {
    title: validated.title,
    message: validated.message,
    ownerId: validated.ownerId,
    commonId: validated.commonId,
    images: validated.images || [],
    files: validated.files || []
  }

  const discussion = await discussionDb.addDiscussion(dicsussionPayload)

  // Broadcast the discussion created event
  await createEvent({
    userId: discussion.ownerId,
    objectId: discussion.id,
    type: EVENT_TYPES.DISCUSSION_CREATED
  });

  return discussion;
};
