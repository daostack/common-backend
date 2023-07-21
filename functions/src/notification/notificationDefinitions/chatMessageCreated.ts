import {
  ChatChannel,
  ChatMessage,
  NotificationDefinition,
} from "../../shared/interfaces";
import { chatMessageDb } from "../../chat/db/chatMessage";
import { chatChannelDb } from "../../chat/db/chatChannel";
import { Timestamp } from "firebase-admin/firestore";
import { Link } from "../../shared/schemas";

export interface ChatMessageNotificationData {
  isDm: boolean;
  senderName: string;
  createdAt: Timestamp;
  senderAvatar: Link;
  chatMessage: ChatMessage;
  chatChannel: ChatChannel;
}

export const chatMessageCreated: NotificationDefinition = {
  data: async (messageId: string): Promise<ChatMessageNotificationData> => {
    const chatMessage = await chatMessageDb.get(messageId, true);
    const chatChannel = await chatChannelDb.get(
      chatMessage.chatChannelId,
      true
    );

    return {
      isDm: chatChannel.participants.length === 2,
      senderName: chatMessage.ownerName,
      createdAt: chatMessage.createdAt,
      senderAvatar: chatMessage.ownerAvatar,
      chatChannel,
      chatMessage,
    };
  },
  notification: async ({
    isDm,
    senderName,
    createdAt,
    senderAvatar,
  }: ChatMessageNotificationData): Promise<{
    isDm: boolean;
    senderName: string;
    createdAt: Timestamp;
    senderAvatar: Link;
  }> => ({
    isDm,
    senderName,
    createdAt,
    senderAvatar,
  }),
  userFilter: async ({
    chatChannel,
    chatMessage,
  }: ChatMessageNotificationData) => {
    const participantsWithoutOwner = new Set(chatChannel.participants);

    participantsWithoutOwner.delete(chatMessage.ownerId);

    return [...participantsWithoutOwner];
  },
};
