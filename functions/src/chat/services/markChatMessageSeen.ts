import { Timestamp } from "firebase-admin/firestore"
import { ChatMessage } from "../../shared/interfaces/chat/ChatMessage"
import { chatMessageUserStatusDb } from "../db/chatMessageUserStatus"

export const markChatMessageSeen = async (chatMessage: ChatMessage) => {
    return await chatMessageUserStatusDb.add({
        chatChannelId: chatMessage.chatChannelId,
        chatMessageId: chatMessage.id,
        userId: chatMessage.ownerId,
        seen: true,
        seenAt: Timestamp.now()
    })
}