import { discussionMessageCollection } from './index';

/**
 * Handles deleting a discussion message
 * @param  id - the id of the discussion message to be deleted
 * @return The discussionMessage before the deletion
 */
export const deleteDiscussionMessage = async (id: string): Promise<boolean> => {

  await discussionMessageCollection
    .doc(id)
    .delete();
    
  return true;
};
