import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { SharedOmit } from '../../../shared/types/SharedOmit';
import { discussionCollection } from './index';
import { OmittedDiscussionCreationProperties } from '../../../shared/types/OmittedDiscussionCreationProperties';

/**
 * Add the id to the passed discussion object and
 * saves it to the database
 *
 * @param discussion - The discussion that we want to save
 */

export const addDiscussion = async (discussion: SharedOmit<Discussion, OmittedDiscussionCreationProperties>): Promise<Discussion> => {

  const discussionDoc: Discussion = {
    id: v4(),
    createdAt: firestore.Timestamp.fromDate(new Date()),
    updatedAt: firestore.Timestamp.fromDate(new Date()),
    createTime: firestore.Timestamp.fromDate(new Date()),
    lastMessage: firestore.Timestamp.fromDate(new Date()),
    messageCount: 0,
    followers: [],

    ...discussion
  };

  await discussionCollection
    .doc(discussionDoc.id)
    .set(discussionDoc);

  return discussionDoc;
};
