import { EVENT_TYPES } from "../enums";
import { BaseEntity } from "./BaseEntity";

export interface Notification extends BaseEntity {
  userFilter: string[];
  seen: string[];
  eventType: EVENT_TYPES;
  data: Record<string, unknown>;
}
