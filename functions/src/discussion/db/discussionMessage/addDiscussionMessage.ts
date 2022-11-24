import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';

import { discussionMessageCollection } from './index';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';
import { BaseEntity } from '../../../shared/interfaces';


export const addDiscussionMessage = async (discussionMessage: Omit<DiscussionMessage, keyof BaseEntity>) => {

  const id = v4()

  const discussionMessageDoc: DiscussionMessage = {
    ...discussionMessage,
    id,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  };

  await discussionMessageCollection
    .doc(id)
    .set(discussionMessageDoc);

  return discussionMessageDoc;
};
