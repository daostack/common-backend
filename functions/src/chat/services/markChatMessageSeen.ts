import { Timestamp } from "firebase-admin/firestore";
import { ChatMessage } from "../../shared/interfaces";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";

export const markChatMessageSeen = async (
  chatMessage: ChatMessage,
  userId: string
) => {
  const existingChatChannelUserStatus = await chatChannelUserStatusDb.get(
    chatMessage.chatChannelId,
    userId,
    false
  );

  if (existingChatChannelUserStatus) {
    return await chatChannelUserStatusDb.update(
      {
        seenOnce: true,
        seenAt: Timestamp.now(),
        notSeenCount: 0,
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
    seen: true,
    seenOnce: true,
    seenAt: Timestamp.now(),
    notSeenCount: 0,
  });
};
