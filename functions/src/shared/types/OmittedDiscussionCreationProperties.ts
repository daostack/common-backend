import { BaseEntity } from "../interfaces";

export type OmittedDiscussionCreationProperties =
  | keyof BaseEntity
  | "createTime"
  | "lastMessage"
  | "messageCount"
  | "followers"
  | "linkedCommonIds"
  | "moderation"
  | "isDeleted";
