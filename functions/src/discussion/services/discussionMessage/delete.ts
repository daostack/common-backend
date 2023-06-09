import { Timestamp } from "firebase-admin/firestore";
import { discussionDb, discussionMessageDb } from "../../db"
import { discussionMessageCollection } from "../../db/discussionMessage";


export const deleteDiscussionMessageService = async (discussionId: string, messageId: string) => {
    await discussionMessageDb.deleteDiscussionMessage(messageId)
    const lastMessage = (
      await discussionMessageCollection
        .where("discussionId", "==", discussionId)
        .orderBy("createdAt", "desc")
        .limit(1)
        .get()
    ).docs[0]?.data();
    await discussionDb.updateDiscussion(discussionId, {
      lastMessage: lastMessage?.createdAt || Timestamp.fromDate(new Date()),
    });
}