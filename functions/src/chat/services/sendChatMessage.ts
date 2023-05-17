import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { createEvent } from "../../util/db/eventDbService";
import { SendChatMessageValidated } from "../controllers/sendChatMessage";
import { chatMessageDb } from "../db/chatMessage";

export const sendChatMessage = async (chatMessageData: SendChatMessageValidated) => {
    const chatMessage = await chatMessageDb.add(chatMessageData)

    await createEvent({
        type: EVENT_TYPES.CHAT_MESSAGE_CREATED,
        userId: chatMessageData.ownerId,
        objectIds: [chatMessage.chatChannelId, chatMessage.id]
    })

    return chatMessage;
}