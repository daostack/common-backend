import { EVENT_TYPES } from '../../shared/enums';
import { IEvent } from '../../shared/interfaces';
import { isArray } from 'lodash';
import { chatChannelDb } from '../db/chatChannel';
import { FieldValue } from 'firebase-admin/firestore';
import { chatMessageDb } from '../db/chatMessage';
import { inboxItemDb } from '../../users/db/inbox';
import { updateChatChannelUserUniqueStatus } from "../business/updateChatChannelUserUniqueStatus";

export const onChatMessageCreated = async (event: Omit<IEvent, 'type'> & { type: EVENT_TYPES.CHAT_MESSAGE_CREATED }) => {
    const { objectIds } = event;
    if (isArray(objectIds)) {
        const [chatChannelId, chatMessageId] = objectIds;

        const chatMessage = await chatMessageDb.get(chatMessageId, true)

        await chatChannelDb.update({
            messageCount: FieldValue.increment(1),
            lastMessage: {
                text: chatMessage.text,
                createdAt: chatMessage.createdAt,
                ownerName: chatMessage.ownerName,
                ownerAvatar: chatMessage.ownerAvatar,
                id: chatMessage.id
            }
        }, chatChannelId, false)

        const chatChannel = await chatChannelDb.get(chatChannelId, true);

        await Promise.all(chatChannel.participants.map(async (participant) => {
            await inboxItemDb.update({
                itemId: chatChannelId,
                userId: participant,
                updatedAt: chatMessage.createdAt
            })

            await updateChatChannelUserUniqueStatus(chatMessage, participant);
        }))

    }
}
