import { BaseEntity } from "../BaseEntity";
import { EVENT_TYPES } from "../../enums";
import { Timestamp } from "firebase-admin/firestore";

type EventNotificationResult = "success" | "missing" | "error";

export interface IEvent extends BaseEntity {
  userId?: string;

  objectId?: string;
  objectIds?: string[];

  type: EVENT_TYPES;

  lease?: {
    expiresAt: Timestamp;
    attempts: number;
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
