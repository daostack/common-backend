import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity , ChatChannel } from '../../../shared/interfaces';
import { ChatChannelCollection } from './ChatChannelCollection';


export const add = async (chatChannel: Omit<ChatChannel, keyof BaseEntity>) => {
  const id = v4();

  const chatChannelDoc = {
    ...chatChannel,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id
  };

  await ChatChannelCollection.doc(id).set(chatChannelDoc);

  return chatChannelDoc;
};
