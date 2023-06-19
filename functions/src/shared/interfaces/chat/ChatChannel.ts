import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";
import { Link } from "../../schemas";

export interface ChatChannel extends BaseEntity {
  name: string;
  description: string;
  participants: string[]; // userIds
  lastMessage?: {
    text: string;
    createdAt: Timestamp;
    ownerName: string;
    ownerAvatar: Link;
    id: string;
    hasFiles?: boolean;
    hasImages?: boolean;
  };
  messageCount: number | FieldValue;
  createdBy: string;
}
