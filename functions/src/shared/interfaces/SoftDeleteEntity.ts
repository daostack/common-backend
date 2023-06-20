import { Timestamp } from "firebase-admin/firestore";

export interface SoftDeleteEntity {
  isDeleted: boolean;

  deletedAt?: Timestamp;
}
