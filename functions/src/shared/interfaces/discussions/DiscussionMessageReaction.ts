import { Timestamp } from "firebase-admin/firestore";

export interface DiscussionMessageReaction {
  userId: string;
  emoji: string;
  createdAt: Timestamp;
}
