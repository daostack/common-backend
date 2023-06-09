import { chatChannelDb } from "../db/chatChannel";
import { chatMessageDb } from "../db/chatMessage";
import { FieldValue } from "firebase-admin/firestore";
import { ChatChannel } from "../../shared/interfaces";

export const deleteChatMessage = async (chatMessageId: string) => {
  const chatMessage = await chatMessageDb.get(chatMessageId, true);
  const chatChannel = await chatChannelDb.get(chatMessage.chatChannelId, true);

  await chatMessageDb.delete(chatMessage.id, chatMessage.chatChannelId);

  const chatChannelUpdate: Partial<ChatChannel> = {
    messageCount: FieldValue.increment(-1),
  };

  if (chatChannel?.lastMessage?.id === chatMessageId) {
    chatChannelUpdate.lastMessage = FieldValue.delete() as unknown as undefined;
  }

  await chatChannelDb.update(
    chatChannelUpdate,
    chatMessage.chatChannelId,
    false
  );

  return { chatMessageId };
};
