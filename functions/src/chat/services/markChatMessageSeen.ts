import { Timestamp } from "firebase-admin/firestore"
import { ChatMessage } from "../../shared/interfaces"
import { chatMessageUserStatusDb } from "../db/chatMessageUserStatus"

export const markChatMessageSeen = async (chatMessage: ChatMessage, userId: string) => {
    return await chatMessageUserStatusDb.add({
        chatChannelId: chatMessage.chatChannelId,
        chatMessageId: chatMessage.id,
        userId,
        seen: true,
        seenAt: Timestamp.now()
    })
}