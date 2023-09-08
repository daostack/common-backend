import { Timestamp } from "firebase-admin/firestore";

export interface InboxItem {
  itemId: string; // id of feedItemFollow or ChatChannel
  updatedAt: Timestamp;
  type: "FeedItemFollow" | "ChatChannel";
}

export interface InboxItemIndex {
  id: string;
}
