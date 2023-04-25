import { Timestamp } from 'firebase-admin/firestore';
import { ChatChannelCollection } from './ChatChannelCollection';
import { ChatChannel } from '../../../shared/interfaces/chat/ChatChannel';
import { BaseEntity } from '../../../shared/interfaces';

export type ChatChannelUpdate = Partial<Pick<Omit<ChatChannel, keyof BaseEntity>, 'name' | 'description' | 'lastMessage' | 'participants' | 'messageCount'>>

export const update = async (chatChannelUpdate: ChatChannelUpdate, chatChannelId: string, setUpdatedAt = true): Promise<ChatChannelUpdate> => {

    const updatingChatChannelEntity: { updatedAt?: Timestamp } & ChatChannelUpdate = {
        ...chatChannelUpdate,
    };

    if (setUpdatedAt) updatingChatChannelEntity.updatedAt = Timestamp.now(),

        await ChatChannelCollection
            .doc(chatChannelId)
            .set(updatingChatChannelEntity, { merge: true });

    return updatingChatChannelEntity;
};
