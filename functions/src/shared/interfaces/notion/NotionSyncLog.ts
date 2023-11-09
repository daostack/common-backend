import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";

export interface NotionSyncLog extends BaseEntity {
  title: string;
  notionPageId?: string;
  discussionId?: string;
  incomingSync?: {
    status: "success" | "error";
    lastSyncAt: Timestamp;
    lastSuccessfulSyncAt?: Timestamp;
    error?: string;
  };
  outgoingSync?: {
    status: "success" | "error";
    lastSyncAt: Timestamp;
    lastSuccessfulSyncAt?: Timestamp;
    error?: string;
  };
}

export interface NotionSyncLogIndex {
  id: string;
}
