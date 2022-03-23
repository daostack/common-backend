import { firestore } from 'firebase-admin';
import { discussionCollection } from './index';
import { IDiscussion } from '../../shared/interfaces/discussions/IDiscussion';

/**
 * Updating dicsussion
 * @param  discussionId 	- id of the discussion to be updated
 * @param  discussion   	- the discussion entity with the changes
 * @return 					- the discussion that was updated
 */
export const updateDiscussion = async (discussionId: string, discussion: IDiscussion): Promise<IDiscussion> => {

  const discussionDoc = {
    ...discussion,
    updatedAt: firestore.Timestamp.now(),
  };

  await discussionCollection
    .doc(discussionId)
    .update(discussionDoc);

  return discussionDoc;
};
