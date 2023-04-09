import { Timestamp } from 'firebase-admin/firestore';
import { discussionCollection } from './discussionCollection';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { NotFoundError } from '../../../util/errors';

type UpdateDiscussionPayload = Partial<
    Pick<Discussion, 'lastMessage' | 'circleVisibility' | 'hiddenMessageCount' | 'title' | 'message'>
>

export const updateDiscussion = async (discussionId: string, update: UpdateDiscussionPayload) => {

  const discussionUpdated = {
    ...update,
    updatedAt: Timestamp.now(),
  };

  const discussionRef = discussionCollection.doc(discussionId)
  const discussionSnapshot = await discussionRef.get()
  const discussion = discussionSnapshot.data();

  if (!discussionSnapshot.exists || discussion?.deletedAt) throw new NotFoundError(discussionId, 'discussion')

  await discussionRef.set(discussionUpdated, { merge: true });

  return discussionUpdated;
};
