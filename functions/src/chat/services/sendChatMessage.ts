import { FieldValue } from "firebase-admin/firestore";
import { EVENT_TYPES } from "../../shared/enums";
import { createEvent } from "../../util/db";
import { updateNewMessageChatChannelUserUniqueStatus } from "../business/newMessageChatChannelUserUniqueStatus";
import { SendChatMessageValidated } from "../controllers/sendChatMessage";
import { chatChannelDb } from "../db/chatChannel";
import { chatMessageDb } from "../db/chatMessage";

export const sendChatMessage = async (
  chatMessageData: SendChatMessageValidated
) => {
  const chatMessage = await chatMessageDb.add(chatMessageData);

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

  await updateNewMessageChatChannelUserUniqueStatus(
    chatMessage,
    chatMessageData.ownerId
  );

  await createEvent({
    type: EVENT_TYPES.CHAT_MESSAGE_CREATED,
    userId: chatMessageData.ownerId,
    objectId: chatMessage.id,
  });

  return chatMessage;
};
