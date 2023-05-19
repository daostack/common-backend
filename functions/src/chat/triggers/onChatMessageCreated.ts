import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { isArray } from 'lodash';
import { chatChannelDb } from '../db/chatChannel';
import { FieldValue } from 'firebase-admin/firestore';
import { chatMessageDb } from '../db/chatMessage';
import { inboxItemDb } from '../../users/db/inbox';

export const onChatMessageCreated = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const { type, objectIds } = eventSnap.data() as IEvent;

        if (type === EVENT_TYPES.CHAT_MESSAGE_CREATED && isArray(objectIds)) {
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
            }))

        }
    });
