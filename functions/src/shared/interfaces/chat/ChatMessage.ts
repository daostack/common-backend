import { Timestamp } from "firebase-admin/firestore";
import { Link, NamedLink } from "../../schemas";
import { BaseEntity } from "../BaseEntity";

export interface ChatMessage extends BaseEntity {
  chatChannelId: string;
  ownerId: string;
  ownerName: string;
  text: string;
  ownerAvatar: Link;
  images?: Link[];
  files?: NamedLink[];
  editedAt?: Timestamp;
  mentions: string[]; // userIds
  parentId?: string;
  reactionCounts?: Record<string, number>;
  linkPreviews?: Array<{
    hidden?: boolean;
    title?: string;
    description?: string;
    image?: {
      height?: number;
      type?: string;
      url: string;
      width?: number;
      alt?: string;
    };
    url: string;
  }>;
}
