import { firestore } from 'firebase-admin';
import { discussionCollection } from './index';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { NotFoundError } from '../../../util/errors';

type UpdateDiscussionPayload = Pick<Discussion, 'lastMessage'>

export const updateDiscussion = async (discussionId: string, update: UpdateDiscussionPayload) => {

  const discussionDoc = {
    ...update,
    updatedAt: firestore.Timestamp.now(),
  };

  const discussion = discussionCollection.doc(discussionId)

  if (!(await discussion.get()).exists) throw new NotFoundError(discussionId, 'discussion')

  await discussion.set(discussionDoc, { merge: true });

  return discussionDoc;
};
