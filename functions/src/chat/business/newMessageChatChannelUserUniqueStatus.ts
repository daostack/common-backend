import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";
import { ChatMessage } from "../../shared/interfaces";

export const updateNewMessageChatChannelUserUniqueStatus = async (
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
      if (userId === chatMessage.ownerId) {
        return await chatChannelUserStatusDb.update(
          {
            notSeenCount: 0,
            lastSeenChatMessageId: chatMessage.id,
            updatedAt: chatMessage.createdAt,
            seenAt: chatMessage.createdAt,
            seenOnce: true,
          },
          chatMessage.chatChannelId,
          chatMessage.ownerId,
          true
        );
      } else {
        return await chatChannelUserStatusDb.update(
          {
            notSeenCount: FieldValue.increment(1),
            updatedAt: Timestamp.now(),
          },
          chatMessage.chatChannelId,
          userId,
          true
        );
      }
    } else {
      if (userId === chatMessage.ownerId) {
        return await chatChannelUserStatusDb.add({
          chatChannelId: chatMessage.chatChannelId,
          lastSeenChatMessageId: chatMessage.id,
          seenAt: chatMessage.createdAt,
          notSeenCount: 0,
          userId,
          seenOnce: true,
          seen: true,
        });
      } else {
        return await chatChannelUserStatusDb.add({
          chatChannelId: chatMessage.chatChannelId,
          notSeenCount: 1,
          seenOnce: false,
          userId,
          seen: false,
        });
      }
    }
  } catch (error) {
    logger.error(error);
  }
};
