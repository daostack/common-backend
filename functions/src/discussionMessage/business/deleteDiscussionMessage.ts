import { discussionMessageDb } from '../database';
import { CommonError } from '../../util/errors';
import { DiscussionMessage } from '../../shared/interfaces/discussions/DiscussionMessage';

export const deleteDiscussionMessage = async (id: string, userId: string): Promise<DiscussionMessage> => {

  const curr: DiscussionMessage = await discussionMessageDb.getDiscussionMessage(id)

  if (!curr || curr.ownerId != userId) {
    throw new CommonError('You cannot delete this discussion message');
  }

  await discussionMessageDb.deleteDiscussionMessage(id)

  return curr

};
