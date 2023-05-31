import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';

import { discussionMessageCollection } from './index';
import { DiscussionMessage , BaseEntity } from '../../../shared/interfaces';


// eslint-disable-next-line @typescript-eslint/ban-types
export const addDiscussionMessage = async (discussionMessage: Omit<DiscussionMessage, keyof BaseEntity | 'ownerType' | 'ownerId'>, ownerId: (string & {}) | 'system') => {

  const id = v4()

  const discussionMessageDoc: DiscussionMessage = {
    ...discussionMessage,
    id,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    ...ownerId === 'system' ? {
      ownerType: 'system'
    } : {
      ownerType: 'user',
      ownerId
    }
  };

  await discussionMessageCollection
    .doc(id)
    .set(discussionMessageDoc);

  return discussionMessageDoc;
};
