import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";

type SyncLeaseStatus = "pending";

export interface CommonNotionIntegration extends BaseEntity {
  databaseId: string;
  lastSuccessfulSyncAt: Timestamp | null;
  syncLease?: {
    jobId: string;
    status: SyncLeaseStatus;
  };
}
