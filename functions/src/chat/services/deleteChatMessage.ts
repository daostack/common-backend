import { chatChannelDb } from "../db/chatChannel";
import { chatMessageDb } from "../db/chatMessage";
import { FieldValue } from "firebase-admin/firestore";
import { ChatChannel, ChatMessage } from "../../shared/interfaces";
import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";
import { isNil } from "lodash";

export const deleteChatMessage = async (chatMessageId: string) => {
  const chatMessage = await chatMessageDb.get(chatMessageId, true);
  const chatChannel = await chatChannelDb.get(chatMessage.chatChannelId, true);

  await chatMessageDb.delete(chatMessage.id, chatMessage.chatChannelId);

  const chatChannelUpdate: Partial<ChatChannel> = {
    messageCount: FieldValue.increment(-1),
  };

  if (chatChannel?.lastMessage?.id === chatMessageId) {
    const currentLastMessage = (
      await db
        .collectionGroup(SUBCOLLECTIONS.ChatMessages)
        .orderBy("createdAt", "desc")
        .limit(1)
        .get()
    ).docs[0]?.data() as ChatMessage;

    if (!isNil(currentLastMessage)) {
      chatChannelUpdate.lastMessage = {
        id: currentLastMessage.id,
        text: currentLastMessage.text,
        createdAt: currentLastMessage.createdAt,
        ownerName: currentLastMessage.ownerName,
        ownerAvatar: currentLastMessage.ownerAvatar,
      };
    } else {
      chatChannelUpdate.lastMessage =
        FieldValue.delete() as unknown as undefined;
    }
  }

  await chatChannelDb.update(
    chatChannelUpdate,
    chatMessage.chatChannelId,
    false
  );

  return { chatMessageId };
};
