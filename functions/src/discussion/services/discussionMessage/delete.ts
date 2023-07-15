import { Timestamp } from "firebase-admin/firestore";
import { discussionDb, discussionMessageDb } from "../../db";
import { discussionMessageCollection } from "../../db/discussionMessage";
import { db } from "../../../settings";
import { COLLECTIONS } from "../../../shared/enums";

export const deleteDiscussionMessageService = async ({
  discussionId,
  messageId,
}: {
  discussionId: string;
  messageId: string;
}) => {
  await discussionMessageDb.deleteDiscussionMessage(messageId);
  const lastMessage = (
    await discussionMessageCollection
      .where("discussionId", "==", discussionId)
      .orderBy("createdAt", "desc")
      .limit(1)
      .get()
  ).docs[0]?.data();
  let lastMessageTimestamp: Timestamp;
  if (lastMessage) {
    lastMessageTimestamp = lastMessage.createdAt;
  } else {
    const discussion = await discussionDb.getDiscussion(discussionId, false);
    if (discussion) {
      lastMessageTimestamp = discussion.createdAt;
    } else {
      lastMessageTimestamp = Timestamp.fromDate(new Date());
    }
  }
  await discussionDb.updateDiscussion(discussionId, {
    lastMessage: lastMessageTimestamp,
  });

  await Promise.all(
    (
      await db
        .collection(COLLECTIONS.Notification)
        .where("data.id", "==", messageId)
        .get()
    ).docs.map(async (doc) => doc.ref.delete())
  );
};
