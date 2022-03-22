import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { IDiscussionMessage } from '../../shared/interfaces/discussions/IDiscussionMessage';
import { SharedOmit } from '../../shared/types/SharedOmit';
import { discussionMessageCollection } from './index';
import { OmittedDiscussionMessageCreationProperties } from '../../shared/types/OmittedDiscussionMessageCreationProperties';

import { userDb } from '../../users/database';

/**
 * Add the discussionMessage object to the database
 *
 * @param discussionMessage - The discussionMessage that we want to save
 */

export const addDiscussionMessage = async (discussionMessage: SharedOmit<IDiscussionMessage, OmittedDiscussionMessageCreationProperties>): Promise<IDiscussionMessage> => {

  const id = v4()

  const user = await userDb.get(discussionMessage.ownerId);

  const discussionMessageDoc: IDiscussionMessage = {
    ...discussionMessage,
    createTime: firestore.Timestamp.fromDate(new Date()),
    ownerAvatar: user.photoURL,
    ownerName: user.firstName + ' ' + user.lastName,

  };

  await discussionMessageCollection
    .doc(id)
    .set(discussionMessageDoc);
  return discussionMessageDoc;
};
