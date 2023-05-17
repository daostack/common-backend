import { Timestamp } from 'firebase-admin/firestore';
import { isNil } from 'lodash';
import { ChatMessageUserStatus } from '../../../shared/interfaces/chat/ChatMessageUserStatus';
import { db } from '../../../settings';
import { SUBCOLLECTIONS } from '../../../shared/enums/COLLECTIONS';

export type ChatMessageUpdate = Pick<ChatMessageUserStatus, 'seen' | 'seenAt' | 'updatedAt'>

export const update = async (
    chatMessageUpdate: ChatMessageUpdate,
    chatMessageId: string,
    setUpdatedAt = true) => {

    if (isNil(chatMessageId)) return undefined

    const updatingChatMessageUserStatusEntity = {
        ...chatMessageUpdate,
    };

    if (setUpdatedAt) updatingChatMessageUserStatusEntity.updatedAt = Timestamp.now(),

        (await db.collectionGroup(SUBCOLLECTIONS.ChatMessagesUserUnique)
            .where('chatMessageId', '==', chatMessageId)
            .get()).docs[0]?.ref.set(updatingChatMessageUserStatusEntity, { merge: true })


    return updatingChatMessageUserStatusEntity;
};
