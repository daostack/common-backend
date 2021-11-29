import { firestore } from 'firebase-admin';
import WriteResult = firestore.WriteResult;

import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';
import { discussionCollection } from './index';

export const updateLastMessage = async (discussionId: string) : Promise<WriteResult> => {

    const discussion = await discussionCollection
      .doc(discussionId)
      .update({
        lastMessage: firestore.Timestamp.now(),
      });
    
    const discussionDoc = (await discussionCollection
      .doc(discussionId)
      .get())
      .data();
    
    await forceCommonUpdatedAt(discussionDoc.commonId);

    return discussion
};
