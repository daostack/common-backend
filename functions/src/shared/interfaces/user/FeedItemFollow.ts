import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";
import { FeedObjectTypes } from "../commons";

export interface FeedItemFollow extends BaseEntity {
  type: FeedObjectTypes;
  feedItemId: string;
  userId: string;
  emailSubscribed: boolean;
  pushSubscribed: boolean;
  commonId: string;
  lastSeen: Timestamp;
  count: number;
  lastActivity: Timestamp;
}

export interface FeedItemFollowIndex {
  id: string;
}
