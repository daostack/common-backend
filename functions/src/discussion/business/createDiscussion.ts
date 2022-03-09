import { validate } from '../../util/validate';
import { discussionDb } from '../database';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IDiscussion } from '../../shared/interfaces/IDiscussion';
import { CreateDiscussionPayload } from '../../shared/types/CreateDiscussionPayload';
import { createDiscussionDataValidationScheme } from '../../shared/schemas/createDiscussionDataValidationScheme';
import { Nullable } from '../../shared/types/Nullable';
import { IDiscussionFile } from '../../shared/interfaces/IDiscussionFile';
import { IDiscussionImage } from '../../shared/interfaces/IDiscussionImage';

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
export const createDiscussion = async ( payload: CreateDiscussionPayload ) : Promise<IDiscussion> => {

  await validate<CreateDiscussionPayload>( payload, createDiscussionDataValidationScheme );

  let p = {
    title: payload.title,
    message: payload.message,
    ownerId: payload.ownerId,
    commonId: payload.commonId,
    images: payload.images as Nullable<IDiscussionImage[]> || [],
    files: payload.files as Nullable<IDiscussionFile[]> || []
  }

  const discussion = await discussionDb.addDiscussion(p)
  
  // Broadcast the discussion created event
  await createEvent({
    userId: discussion.ownerId,
    objectId: discussion.id,
    type: EVENT_TYPES.DISCUSSION_CREATED
  });

  return discussion;
};
