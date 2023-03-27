import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';

import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { SharedOmit } from '../../../shared/types/SharedOmit';
import { discussionCollection } from './discussionCollection';
import { OmittedDiscussionCreationProperties } from '../../../shared/types/OmittedDiscussionCreationProperties';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

/**
 * Add the id to the passed discussion object and
 * saves it to the database
 *
 * @param discussion - The discussion that we want to save
 */

export const addDiscussion = async (discussion: SharedOmit<Discussion, OmittedDiscussionCreationProperties>, manager?: TransactionManager): Promise<Discussion> => {

  const discussionDoc: Discussion = {
    id: v4(),
    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date()),
    lastMessage: Timestamp.fromDate(new Date()),
    messageCount: 0,
    followers: [],

    ...discussion
  };

  if (manager) {
    manager.set(discussionCollection
    .doc(discussionDoc.id), discussionDoc);
  } else {
    await discussionCollection
    .doc(discussionDoc.id)
    .set(discussionDoc);
  }
  

  return discussionDoc;
};
