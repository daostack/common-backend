import { discussionMessageDb } from '../database';
import { CommonError } from '../../util/errors';
import { IDiscussionMessage } from '../../shared/interfaces/discussions/IDiscussionMessage';

export const deleteDiscussionMessage = async (id: string, userId: string): Promise<IDiscussionMessage> => {

  const curr: IDiscussionMessage = await discussionMessageDb.getDiscussionMessage(id)

  if (!curr || curr.ownerId != userId) {
    throw new CommonError('You cannot delete this discussion message');
  }

  await discussionMessageDb.deleteDiscussionMessage(id)

  return curr

};
