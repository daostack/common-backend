import { Timestamp } from "firebase-admin/firestore";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";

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
    const status = await chatChannelUserStatusDb.update(
      {
        seenOnce: true,
        seenAt: Timestamp.now(),
        seen: true,
        notSeenCount: 0,
        updatedAt: Timestamp.now(),
      },
      chatChannelId,
      userId,
      true
    );

    await userDb.update(userId, {
      inboxCounter: await getInboxCounter(userId),
    });

    return status;
  }

  const status = await chatChannelUserStatusDb.add({
    chatChannelId: chatChannelId,
    userId,
    seenOnce: true,
    seen: true,
    seenAt: Timestamp.now(),
    notSeenCount: 0,
  });

  await userDb.update(userId, {
    inboxCounter: await getInboxCounter(userId),
  });

  return status;
};
