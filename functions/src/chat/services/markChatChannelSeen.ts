import { Timestamp } from "firebase-admin/firestore";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";

export const markChatChannelSeen = async (
  chatChannelId: string,
  userId: string
) => {
  const existingChatChannelUserStatus = await chatChannelUserStatusDb.get(
    chatChannelId,
    userId,
    false
  );

  if (existingChatChannelUserStatus) {
    return await chatChannelUserStatusDb.update(
      {
        seenOnce: true,
        seenAt: Timestamp.now(),
        notSeenCount: 0,
        updatedAt: Timestamp.now(),
      },
      chatChannelId,
      userId,
      true
    );
  }

  return await chatChannelUserStatusDb.add({
    chatChannelId: chatChannelId,
    userId,
    seenOnce: true,
    seenAt: Timestamp.now(),
    notSeenCount: 0,
  });
};
