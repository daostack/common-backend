import { BaseEntity } from "../BaseEntity";
import { EVENT_TYPES } from "../../enums";
import { Timestamp } from "firebase-admin/firestore";
import { FEED_ITEM_CREATE_ACTION } from "../../../commons/business/createCommonFeedObject/types";

type EventNotificationResult = "success" | "missing" | "error";
type EventLeaseStatus = "success" | "pending" | "error";

type BaseEvent = BaseEntity & {
  userId?: string;

  objectId?: string;
  objectIds?: string[];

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
};

export type IEvent = BaseEvent &
  (
    | {
        type: Exclude<EVENT_TYPES, EVENT_TYPES.NEW_FEED_ITEM_CREATED>;
        data?: Record<string, unknown>;
      }
    | {
        type: EVENT_TYPES.NEW_FEED_ITEM_CREATED;
        data:
          | {
              sourceAction: FEED_ITEM_CREATE_ACTION;
            }
          | undefined;
      }
  );
