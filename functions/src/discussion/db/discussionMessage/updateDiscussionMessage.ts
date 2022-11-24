import { Timestamp } from 'firebase-admin/firestore';
import { discussionMessageCollection } from './index';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';
import { NotFoundError } from '../../../util/errors';

export const updateDiscussionMessage = async (discussionMessageId: string, update: Partial<DiscussionMessage>) => {

  const discussionMessageEntity = {
    ...update,
    updatedAt: Timestamp.now(),
  };

  const discussionMessage = discussionMessageCollection.doc(discussionMessageId)

  if (!(await discussionMessage.get()).exists) throw new NotFoundError(discussionMessageId, 'discussionMessageId')


  await discussionMessage.set(discussionMessageEntity, { merge: true });

  return discussionMessageEntity;
};
