import { Timestamp } from "firebase-admin/firestore";
import { discussionDb } from "../../db";

interface UpdateDiscussionService {
  discussionId: string
  title: string;
  message: string;
}

export const updateDiscussionService = async (discussion: UpdateDiscussionService) => {
  await discussionDb.updateDiscussion(discussion.discussionId, {
    title: discussion.title,
    message: discussion.message,
    editedAt: Timestamp.now()
  });
}
