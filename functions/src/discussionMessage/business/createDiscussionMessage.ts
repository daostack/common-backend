import { discussionMessageDb } from '../database';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { DiscussionMessage } from '../../shared/interfaces/discussions/DiscussionMessage';
import { CreateDiscussionMessagePayload } from '../../shared/types/CreateDiscussionMessagePayload';
import { userDb } from '../../users/db';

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
export const createDiscussionMessage = async (payload: CreateDiscussionMessagePayload): Promise<DiscussionMessage> => {

  const user = await userDb.get(payload.ownerId);

  const discussionMessage = await discussionMessageDb.addDiscussionMessage({
    text: payload.text,
    ownerId: payload.ownerId,
    commonId: payload.commonId,
    discussionId: payload.discussionId,
    images: payload.images,
    parentId: payload.parentId,
    tags: payload.tags,
    ownerAvatar: user.photoURL,
    ownerName: `${user.firstName}  ${user.lastName}`,
  })

  await createEvent({
    userId: discussionMessage.ownerId,
    type: EVENT_TYPES.MESSAGE_CREATED
  });

  return discussionMessage;
};
