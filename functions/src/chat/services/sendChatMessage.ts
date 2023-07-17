import { EVENT_TYPES } from "../../shared/enums";
import { createEvent } from "../../util/db";
import { SendChatMessageValidated } from "../controllers/sendChatMessage";
import { chatMessageDb } from "../db/chatMessage";

export const sendChatMessage = async (
  chatMessageData: SendChatMessageValidated
) => {
  const chatMessage = await chatMessageDb.add(chatMessageData);

  await createEvent({
    type: EVENT_TYPES.CHAT_MESSAGE_CREATED,
    userId: chatMessageData.ownerId,
    objectId: chatMessage.id,
  });

  return chatMessage;
};
