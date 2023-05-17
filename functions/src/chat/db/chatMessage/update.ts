import { Timestamp } from 'firebase-admin/firestore';
import { ChatMessage } from '../../../shared/interfaces/chat/ChatMessage';
import { isNil } from 'lodash';
import { db } from '../../../settings';
import { SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { BaseEntity } from '../../../shared/interfaces';

export type ChatMessageUpdate = Partial<Pick<Omit<ChatMessage, keyof BaseEntity>, 'text' | 'images' | 'files' | 'editedAt' | 'mentions'>>

export const update = async (
    chatMessageUpdate: ChatMessageUpdate,
    chatMessageId: string,
    setUpdatedAt = true) => {

    if (isNil(chatMessageId)) return undefined

    const updatingChatMessageEntity: ChatMessageUpdate & { updatedAt?: Timestamp } = {
        ...chatMessageUpdate,
    };

    if (setUpdatedAt) updatingChatMessageEntity.updatedAt = Timestamp.now()

    const chatMessage = (await db.collectionGroup(SUBCOLLECTIONS.ChatMessages).where("id", '==', chatMessageId).get()).docs[0]

    await chatMessage.ref.set(updatingChatMessageEntity, { merge: true })

    return updatingChatMessageEntity;
};
