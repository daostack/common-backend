import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { isString } from "lodash";
import { chatChannelDb } from "../db/chatChannel";
import { FieldValue } from "firebase-admin/firestore";
import { chatMessageDb } from "../db/chatMessage";
import { updateNewMessageChatChannelUserUniqueStatus } from "../business/newMessageChatChannelUserUniqueStatus";

export const onChatMessageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.CHAT_MESSAGE_CREATED }
) => {
  const { objectId: chatMessageId } = event;
  if (isString(chatMessageId)) {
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
          hasFiles: !!chatMessage?.files?.length,
          hasImages: !!chatMessage?.images?.length,
        },
      },
      chatMessage.chatChannelId
    );

    const chatChannel = await chatChannelDb.get(
      chatMessage.chatChannelId,
      true
    );

    await Promise.all(
      chatChannel.participants.map(async (participant) => {
        await updateNewMessageChatChannelUserUniqueStatus(
          chatMessage,
          participant
        );
      })
    );
  }
};
