import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { isNil } from 'lodash';
import { ChatMessagesUserStatusSubcollection } from './ChatMessagesUserStatusSubcollection';
import { ChatMessageUserStatus } from '../../../shared/interfaces/chat/ChatMessageUserStatus';


export const add = async (chatMessage: Omit<ChatMessageUserStatus, keyof BaseEntity>) => {
    if (isNil(chatMessage?.chatChannelId) || isNil(chatMessage?.chatMessageId)) return undefined

    const id = v4();

    const chatMessageUserStatusDoc: ChatMessageUserStatus = {
        ...chatMessage,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id
    };

    await ChatMessagesUserStatusSubcollection(chatMessage.chatChannelId, chatMessage.chatMessageId).doc(id).set(chatMessageUserStatusDoc);

    return chatMessageUserStatusDoc;
};
