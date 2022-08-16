import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { discussionMessageCollection } from './index';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';


export const addDiscussionMessage = async (discussionMessage: Omit<DiscussionMessage, 'createTime'>) => {

  const id = v4()

  const discussionMessageDoc = {
    ...discussionMessage,
    createTime: firestore.Timestamp.now()
  };

  await discussionMessageCollection
    .doc(id)
    .set(discussionMessageDoc);

  return discussionMessageDoc;
};
