import { firestore } from 'firebase-admin';
import { discussionMessageCollection } from './index';
import { IDiscussionMessage } from '../../shared/interfaces/discussions/IDiscussionMessage';

/**
 * Handles updating a discussion message
 * @param  discussionMessageId 		- the id of the discussion message
 * @param  discussionMessage   		- the discussionMessage with the changes
 * @return The discussionMessage after the changes
 */
export const updateDiscussionMessage = async (discussionMessageId: string, discussionMessage: IDiscussionMessage): Promise<IDiscussionMessage> => {

  const discussionMessageEntity = {
    ...discussionMessage,
    updatedAt: firestore.Timestamp.now(),
  };

  await discussionMessageCollection
    .doc(discussionMessageId)
    .update(discussionMessageEntity);

  return discussionMessageEntity;
};
