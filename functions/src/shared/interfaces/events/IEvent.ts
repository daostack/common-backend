import { BaseEntity } from "../BaseEntity";
import { EVENT_TYPES } from "../../enums";
import { Timestamp } from "firebase-admin/firestore";

type EventNotificationResult = "success" | "missing" | "error";
type EventLeaseStatus = "success" | "pending" | "error";

export interface IEvent extends BaseEntity {
  userId?: string;

  objectId?: string;
  objectIds?: string[];

  type: EVENT_TYPES;

  lease?: {
    expiresAt: Timestamp;
    attempts: number;
    status: EventLeaseStatus;
  };

  notificationStatus?: {
    email?: {
      result: EventNotificationResult;
    };
    push?: {
      result: EventNotificationResult;
    };
  };
}
