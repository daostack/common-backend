import {
  ChatChannel,
  ChatMessage,
  NotificationDefinition,
  NotificationUserFilter,
  UserPushNotificationPreference,
} from "../../shared/interfaces";
import { chatMessageDb } from "../../chat/db/chatMessage";
import { chatChannelDb } from "../../chat/db/chatChannel";
import { Timestamp } from "firebase-admin/firestore";
import { Link } from "../../shared/schemas";
import { richTextToPlainText } from "../../discussion/business/discussionMessage/utils/textExtractor";
import { isArray } from "lodash";
import { COLLECTIONS } from "../../shared/enums";
import { userDb } from "../../users/db";

export interface ChatMessageNotificationData {
  isDm: boolean;
  senderName: string;
  createdAt: Timestamp;
  senderAvatar: Link;
  title: string;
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
      title: chatMessage.text,
      chatChannel,
      chatMessage,
    };
  },
  notification: async ({
    isDm,
    senderName,
    createdAt,
    title,
    senderAvatar,
  }: ChatMessageNotificationData): Promise<{
    isDm: boolean;
    senderName: string;
    createdAt: Timestamp;
    senderAvatar: Link;
    title: string;
  }> => ({
    isDm,
    senderName,
    title,
    createdAt,
    senderAvatar,
  }),
  fcmMessage: ({
    chatMessage,
    senderName,
    chatChannel,
  }: ChatMessageNotificationData) => {
    let plainTextMessage: string;
    try {
      const parsedMessage = JSON.parse(chatMessage.text);
      plainTextMessage = isArray(parsedMessage)
        ? richTextToPlainText(parsedMessage)
        : chatMessage.text;
    } catch (e) {
      plainTextMessage = chatMessage.text;
    }
    return {
      data: {
        chatChannelId: chatChannel.id,
      },
      notification: {
        title: senderName,
        body: plainTextMessage,
      },
      apns: {
        payload: {
          aps: {
            threadId: `${COLLECTIONS.ChatChannel}-${chatChannel.id}`,
          },
        },
      },
    };
  },
  userFilter: async ({
    chatChannel,
    chatMessage,
  }: ChatMessageNotificationData) => {
    const result: NotificationUserFilter = { push: [] };
    const participantsWithoutOwner = new Set(chatChannel.participants);

    participantsWithoutOwner.delete(chatMessage.ownerId);

    const users = await userDb.getMany({ ids: [...participantsWithoutOwner] });
    await Promise.all(
      users.map(async (user) => {
        if (
          user.pushNotificationPreference ===
          UserPushNotificationPreference.None
        ) {
          return;
        }
        if (
          !user.pushNotificationPreference ||
          user.pushNotificationPreference ===
            UserPushNotificationPreference.All ||
          user.pushNotificationPreference ===
            UserPushNotificationPreference.Important
        ) {
          result.push.push(user.uid);
          return;
        }

        return;
      })
    );

    return result;
  },
};
