
import { Timestamp } from "firebase-admin/firestore"
import { ChatMessagesSubcollection } from "../db/chatMessage/ChatMessagesSubcollection";

export const getChatChannelMessages = async (chatChannelId: string, { startAfter, limit = 10 }: { startAfter: Timestamp | undefined, limit: number | undefined }) => {
    let chatMessagesQuery = ChatMessagesSubcollection(chatChannelId)
        .orderBy('lastActivity', 'desc')

    if (startAfter) {
        chatMessagesQuery = chatMessagesQuery.startAfter(startAfter);
    }

    const chatMessages = (await chatMessagesQuery.limit(limit).get()).docs.map(message => message.data())

    const firstDocTimestamp = chatMessages[0]?.updatedAt || null;
    const lastDocTimestamp =
        chatMessages[chatMessages.length - 1]?.updatedAt || null;



    return {
        chatMessages,
        firstDocTimestamp,
        lastDocTimestamp,
        count: chatMessages.length,
        hasMore: chatMessages.length === limit,
    }
}
