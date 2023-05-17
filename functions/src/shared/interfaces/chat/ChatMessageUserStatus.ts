import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";

export interface ChatMessageUserStatus extends BaseEntity {
    chatChannelId: string;
    chatMessageId: string;
    userId: string;
    seen: boolean;
    seenAt: Timestamp;
}
