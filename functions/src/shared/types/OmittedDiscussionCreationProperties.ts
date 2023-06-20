import { BaseEntity } from "../interfaces";

export type OmittedDiscussionCreationProperties =
  | keyof BaseEntity
  | "createTime"
  | "lastMessage"
  | "messageCount"
  | "followers"
  | "moderation"
  | "isDeleted";
