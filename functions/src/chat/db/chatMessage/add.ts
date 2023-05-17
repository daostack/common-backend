import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { ChatMessagesSubcollection } from './ChatMessagesSubcollection';
import { ChatMessage } from '../../../shared/interfaces/chat/ChatMessage';
import { isNil } from 'lodash';
import { CommonError } from '../../../util/errors';


export const add = async (chatMessage: Omit<ChatMessage, keyof BaseEntity>) => {
    if (isNil(chatMessage?.chatChannelId)) throw new CommonError('chatChannelId is required', chatMessage)

    const id = v4();

    const chatMessageDoc: ChatMessage = {
        ...chatMessage,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id
    };

    await ChatMessagesSubcollection(chatMessage.chatChannelId).doc(id).set(chatMessageDoc);

    return chatMessageDoc;
};
