import { BaseEntity } from "../BaseEntity";
import { EVENT_TYPES } from "../../enums";

export interface IEvent extends BaseEntity {
  userId?: string;

  objectId?: string;
  objectIds?: string[];

  type: EVENT_TYPES;
}
