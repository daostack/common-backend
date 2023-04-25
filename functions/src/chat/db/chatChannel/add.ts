import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { ChatChannelCollection } from './ChatChannelCollection';
import { ChatChannel } from '../../../shared/interfaces/chat/ChatChannel';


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
