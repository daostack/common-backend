import { chatChannelDb } from "../db/chatChannel";
import { chatMessageDb } from "../db/chatMessage";
import { FieldValue } from "firebase-admin/firestore";
import { ChatChannel, ChatMessage } from "../../shared/interfaces";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { isNil } from "lodash";
import { deleteMessageChatChannelUserUniqueStatus } from "../business/deleteMessageChatChannelUserUniqueStatus";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";
import { inboxItemDb } from "../../users/db/inbox";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";
import { ChatChannelUpdate } from "../db/chatChannel/update";

export const deleteChatMessage = async (chatMessageId: string) => {
  const chatMessage = await chatMessageDb.get(chatMessageId, true);
  const chatChannel = await chatChannelDb.get(chatMessage.chatChannelId, true);

  await chatMessageDb.delete(chatMessage.id, chatMessage.chatChannelId);

  const chatChannelUpdate: ChatChannelUpdate = {
    messageCount: FieldValue.increment(-1),
  };

  let currentLastMessage: ChatMessage | undefined;
  let newLastMessage: ChatChannel["lastMessage"];

  if (chatChannel?.lastMessage?.id === chatMessageId) {
    currentLastMessage = (
      await db
        .collection(COLLECTIONS.ChatChannel)
        .doc(chatMessage.chatChannelId)
        .collection(SUBCOLLECTIONS.ChatMessages)
        .orderBy("createdAt", "desc")
        .limit(1)
        .get()
    ).docs[0]?.data() as ChatMessage;

    if (!isNil(currentLastMessage)) {
      newLastMessage = {
        id: currentLastMessage.id,
        text: currentLastMessage.text,
        createdAt: currentLastMessage.createdAt,
        ownerName: currentLastMessage.ownerName,
        ownerAvatar: currentLastMessage.ownerAvatar,
      };
      chatChannelUpdate.lastMessage = newLastMessage;
      chatChannelUpdate.updatedAt = currentLastMessage.createdAt;
    } else {
      chatChannelUpdate.lastMessage =
        FieldValue.delete() as unknown as undefined;
    }
    chatChannelUpdate.updatedAt = chatChannel.createdAt;
  }

  await chatChannelDb.update(
    chatChannelUpdate,
    chatMessage.chatChannelId,
    false
  );

  await Promise.all(
    chatChannel.participants.map(async (participant) => {
      await deleteMessageChatChannelUserUniqueStatus({
        deletedMessage: chatMessage,
        currentLastMessage,
        userId: participant,
        chatChannelId: chatMessage.chatChannelId,
      });

      await userDb.update(participant, {
        inboxCounter: await getInboxCounter(participant),
      });

      const chatChannelUserUnique = await chatChannelUserStatusDb.get(
        chatMessage.chatChannelId,
        participant,
        false
      );

      const updatedChatChannel = await chatChannelDb.get(
        chatMessage.chatChannelId,
        true
      );

      const unread =
        updatedChatChannel.messageCount > 0 &&
        (!chatChannelUserUnique ||
          chatChannelUserUnique.notSeenCount > 0 ||
          !chatChannelUserUnique.seen);

      await inboxItemDb.update({
        itemId: chatMessage.chatChannelId,
        userId: participant,
        unread,
        itemUpdatedAt: newLastMessage?.createdAt ?? chatChannel?.createdAt,
      });
    })
  );

  return { chatMessageId };
};
