import { isUndefined, omitBy } from "lodash";
import { UpdateChatMessageValidated } from "../controllers/updateChatMessage";
import { chatMessageDb } from "../db/chatMessage";
import { Timestamp } from "firebase-admin/firestore";
import { ChatMessageUpdate } from "../db/chatMessage/update";
import { chatChannelDb } from "../db/chatChannel";

export const updateChatMessage = async (
  updateChatMessageData: UpdateChatMessageValidated,
  chatMessageId: string
) => {
  const definedUpdate = omitBy(
    updateChatMessageData,
    isUndefined
  ) as ChatMessageUpdate;

  if (
    updateChatMessageData.text ||
    updateChatMessageData.mentions ||
    updateChatMessageData.images ||
    updateChatMessageData.files
  ) {
    definedUpdate.editedAt = Timestamp.now();
  }

  await chatMessageDb.update(definedUpdate, chatMessageId, true);

  const chatMessage = await chatMessageDb.get(chatMessageId, true);

  await chatChannelDb.update(
    {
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

  return chatMessage;
};
