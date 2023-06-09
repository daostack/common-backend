import { Timestamp } from "firebase-admin/firestore";
import { Link } from "../../schemas";
import { BaseEntity } from "../BaseEntity";


export interface ChatMessage extends BaseEntity {
  chatChannelId: string;
  ownerId: string;
  ownerName: string;
  text: string;
  ownerAvatar: Link;
  images?: Link[];
  files?: Link[];
  editedAt?: Timestamp;
  mentions: string[]; // userIds
  parentId?: string;
}
