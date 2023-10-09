import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";

export interface ChatChannelUserStatus extends BaseEntity {
  chatChannelId: string;
  userId: string;
  lastSeenChatMessageId?: string;
  notSeenCount: number | FieldValue;
  seen: boolean;
  seenOnce?: boolean;
  seenAt?: Timestamp;
}
