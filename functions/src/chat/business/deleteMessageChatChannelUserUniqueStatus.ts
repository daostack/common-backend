import { isNil } from "lodash";
import { ChatMessage } from "../../shared/interfaces";
import { chatChannelUserStatusDb } from "../db/chatChannelUserStatus";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { chatMessageDb } from "../db/chatMessage";
import dayjs from "dayjs";

interface IDeleteMessageChatChannelDto {
  deletedMessage: ChatMessage;
  currentLastMessage: ChatMessage | undefined;
  userId: string;
  chatChannelId: string;
}

export const deleteMessageChatChannelUserUniqueStatus = async ({
  deletedMessage,
  currentLastMessage,
  userId,
  chatChannelId,
}: IDeleteMessageChatChannelDto) => {
  try {
    const existingChatChannelUserStatus = await chatChannelUserStatusDb.get(
      chatChannelId,
      userId,
      false
    );

    if (existingChatChannelUserStatus) {
      // if last seen message is the deleted message, set last seen message to the current last message or remove it if there is no current last message
      if (
        existingChatChannelUserStatus?.lastSeenChatMessageId ===
        deletedMessage.id
      ) {
        return await chatChannelUserStatusDb.update(
          {
            updatedAt: Timestamp.now(),
            lastSeenChatMessageId: isNil(currentLastMessage)
              ? (FieldValue.delete() as unknown as undefined)
              : currentLastMessage.id,
          },
          chatChannelId,
          userId,
          true
        );
      }

      const currentLastMessageSeenForUser =
        existingChatChannelUserStatus?.lastSeenChatMessageId
          ? await chatMessageDb.get(
              existingChatChannelUserStatus?.lastSeenChatMessageId,
              false
            )
          : undefined;

      // if deleted message is after last seen message decrement unseen count by 1
      if (!isNil(currentLastMessageSeenForUser)) {
        const currentLastMessageDate = currentLastMessage?.createdAt?.toDate();
        const deletedMessageDate = deletedMessage?.createdAt?.toDate();

        if (dayjs(currentLastMessageDate).isBefore(deletedMessageDate)) {
          return await chatChannelUserStatusDb.update(
            {
              notSeenCount: FieldValue.increment(-1),
              updatedAt: Timestamp.now(),
            },
            chatChannelId,
            userId,
            true
          );
        }
      }

      // if deleted message is before last seen do nothing
    }
  } catch (error) {
    logger.error(error, "deleteMessageChatChannelUserUniqueStatus");
  }
};
