import { Timestamp } from 'firebase-admin/firestore';
import { discussionCollection } from './discussionCollection';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { NotFoundError } from '../../../util/errors';

export type UpdateDiscussionPayload = Partial<Pick<Discussion, 'lastMessage' | 'circleVisibility' | 'title' | 'message' | 'editedAt' | 'hiddenMessageCount'>>

export const updateDiscussion = async (discussionId: string, update: UpdateDiscussionPayload) => {

  const discussionDoc = {
    ...update,
    updatedAt: Timestamp.now(),
  };

  const discussion = discussionCollection.doc(discussionId)

  if (!(await discussion.get()).exists) throw new NotFoundError(discussionId, 'discussion')

  await discussion.set(discussionDoc, { merge: true });

  return discussionDoc;
};
