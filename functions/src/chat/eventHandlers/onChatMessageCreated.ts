import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { isString } from "lodash";
import { chatChannelDb } from "../db/chatChannel";
import { chatMessageDb } from "../db/chatMessage";
import { updateNewMessageChatChannelUserUniqueStatus } from "../business/newMessageChatChannelUserUniqueStatus";

export const onChatMessageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.CHAT_MESSAGE_CREATED }
) => {
  const { objectId: chatMessageId } = event;
  if (isString(chatMessageId)) {
    const chatMessage = await chatMessageDb.get(chatMessageId, true);

    const chatChannel = await chatChannelDb.get(
      chatMessage.chatChannelId,
      true
    );

    await Promise.all(
      chatChannel.participants.map(async (participant) => {
        if (participant !== chatMessage.ownerId) {
          await updateNewMessageChatChannelUserUniqueStatus(
            chatMessage,
            participant
          );
        }
      })
    );
  }
};
