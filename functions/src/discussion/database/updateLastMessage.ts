import { firestore } from 'firebase-admin';
import WriteResult = firestore.WriteResult;

import { discussionCollection } from './index';

export const updateLastMessage = async (discussionId: string): Promise<WriteResult> =>
  await discussionCollection
    .doc(discussionId)
    .update({
      lastMessage: firestore.Timestamp.now(),
    });
