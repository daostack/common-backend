import { discussionMessageDb } from '../database';
import { CommonError } from '../../util/errors';
import { validate } from '../../util/validate';
import { updateDiscussionMessageDataValidationScheme } from '../../shared/schemas/updateDiscussionMessageDataValidationScheme';
import { UpdateDiscussionMessagePayload } from '../../shared/types/UpdateDiscussionMessagePayload';
import { IDiscussionMessage } from '../../shared/interfaces/IDiscussionMessage';

export const updateDiscussionMessage = async (discussionMessageId: string, payload: UpdateDiscussionMessagePayload) : Promise<IDiscussionMessage> => {
	
  await validate<UpdateDiscussionMessagePayload>(payload, updateDiscussionMessageDataValidationScheme); 
  
  let curr : IDiscussionMessage = await discussionMessageDb.getDiscussionMessage(discussionMessageId)

  if ( !curr || curr.ownerId != payload.ownerId ) {
    throw new CommonError('You cannot update this discussion message');
	}

  let discussionMessage : IDiscussionMessage = {
    commonId: curr.commonId,
    discussionId: curr.discussionId,
    ownerId: curr.ownerId,
    ownerName: curr.ownerName,
    text: payload.text,
    createTime: curr.createTime,
    ownerAvatar: curr.ownerAvatar,
    moderation: curr.moderation,
    parentId: curr.parentId,
    images: payload.images,
    tags: payload.tags,
  }
  
  return discussionMessageDb.updateDiscussionMessage(discussionMessageId, discussionMessage)
  
};
