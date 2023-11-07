import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";

type SyncLeaseStatus = "success" | "pending" | "error";

export interface CommonNotionIntegration extends BaseEntity {
  databaseId: string;
  integrationSecret: string;
  lastSuccessfulSyncAt: Timestamp | null;
  syncLease?: {
    expiresAt: Timestamp;
    attempts: number;
    status: SyncLeaseStatus;
  };
}
