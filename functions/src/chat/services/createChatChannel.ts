import { CreateChatChannelValidated } from "../controllers/createChatChannel";
import { chatChannelDb } from "../db/chatChannel";

export const createChatChannel = async ({ userId, participants, description, name }: CreateChatChannelValidated) => {

    return await chatChannelDb.add({
        name,
        description,
        participants,
        createdBy: userId,
        messageCount: 0,
    })
}