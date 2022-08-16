import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { DiscussionMessage } from '../../shared/interfaces/discussions/DiscussionMessage';
import { discussionMessageCollection } from './index';


export const addDiscussionMessage = async (discussionMessage: Omit<DiscussionMessage, 'createTime'>) => {

  const id = v4()

  const discussionMessageDoc: DiscussionMessage = {
    ...discussionMessage,
    createTime: firestore.Timestamp.now()
  };

  await discussionMessageCollection
    .doc(id)
    .set(discussionMessageDoc);

  return discussionMessageDoc;
};
