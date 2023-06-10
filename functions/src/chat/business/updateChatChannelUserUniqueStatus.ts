import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";
import { ChatMessage } from "../../shared/interfaces";

export const updateChatChannelUserUniqueStatus = async (
  chatMessage: ChatMessage,
  userId: string
) => {
  try {
    const existingChatChannelUserStatus = await chatChannelUserStatusDb.get(
      chatMessage.chatChannelId,
      userId,
      false
    );

    if (existingChatChannelUserStatus) {
      return await chatChannelUserStatusDb.update(
        {
          notSeenCount: FieldValue.increment(1),
          lastSeenChatMessageId: chatMessage.id,
          updatedAt: Timestamp.now(),
        },
        chatMessage.chatChannelId,
        userId,
        true
      );
    }

    return await chatChannelUserStatusDb.add({
      chatChannelId: chatMessage.chatChannelId,
      lastSeenChatMessageId: chatMessage.id,
      userId,
      seenOnce: false,
      notSeenCount: 1,
    });
  } catch (error) {
    logger.error(error);
  }
};
