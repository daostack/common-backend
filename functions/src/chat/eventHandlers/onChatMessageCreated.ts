import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { isArray } from "lodash";
import { chatChannelDb } from "../db/chatChannel";
import { FieldValue } from "firebase-admin/firestore";
import { chatMessageDb } from "../db/chatMessage";
import { inboxItemDb } from "../../users/db/inbox";
import { updateChatChannelUserUniqueStatus } from "../business/updateChatChannelUserUniqueStatus";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";

export const onChatMessageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.CHAT_MESSAGE_CREATED }
) => {
  const { objectIds } = event;
  if (isArray(objectIds)) {
    const [chatChannelId, chatMessageId] = objectIds;

    const chatMessage = await chatMessageDb.get(chatMessageId, true);

    await chatChannelDb.update(
      {
        messageCount: FieldValue.increment(1),
        lastMessage: {
          text: chatMessage.text,
          createdAt: chatMessage.createdAt,
          ownerName: chatMessage.ownerName,
          ownerAvatar: chatMessage.ownerAvatar,
          id: chatMessage.id,
        },
      },
      chatChannelId,
      false
    );

    const chatChannel = await chatChannelDb.get(chatChannelId, true);

    await Promise.all(
      chatChannel.participants.map(async (participant) => {
        if (participant === chatMessage.ownerId) {
          return await chatChannelUserStatusDb.update(
            {
              notSeenCount: 0,
              lastSeenChatMessageId: chatMessageId,
              updatedAt: chatMessage.createdAt,
              seenOnce: true,
              seenAt: chatMessage.createdAt,
            },
            chatChannelId,
            participant,
            true
          );
        }

        await inboxItemDb.update({
          itemId: chatChannelId,
          userId: participant,
          updatedAt: chatMessage.createdAt,
        });

        await userDb.update(participant, {
          inboxCounter: await getInboxCounter(participant),
        });

        await updateChatChannelUserUniqueStatus(chatMessage, participant);
      })
    );
  }
};
