import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";

export enum LastSeenEntity {
  DiscussionMessage = "discussionMessage",
}

export interface CommonFeedObjectUserUnique extends BaseEntity {
  userId: string;
  lastSeen?: {
    type: LastSeenEntity;
    id: string;
  };
  lastSeenAt?: Timestamp;
  count: number;
  feedObjectId: string;
  commonId: string;
  seenOnce: boolean;
  seen: boolean;
  hasUnseenMention: boolean;
}

export type CommonFeedObjectUserUniqueUpdate = Partial<
  Pick<
    CommonFeedObjectUserUnique,
    | "lastSeen"
    | "lastSeenAt"
    | "updatedAt"
    | "count"
    | "seenOnce"
    | "seen"
    | "hasUnseenMention"
  >
>;

export interface CommonFeedObjectUserUniqueIndex {
  id: string;
}
