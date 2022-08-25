import { discussionMessageDb } from "../../db"


export const deleteDiscussionMessageService = async (messageId: string) => {
    await discussionMessageDb.deleteDiscussionMessage(messageId)
}