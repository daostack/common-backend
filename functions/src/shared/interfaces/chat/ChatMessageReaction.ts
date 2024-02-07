import { Timestamp } from "firebase-admin/firestore";

export interface ChatMessageReaction {
  userId: string;
  emoji: string;
  createdAt: Timestamp;
}
