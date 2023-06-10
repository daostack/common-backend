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
  count: number;
  feedObjectId: string;
  commonId: string;
  seenOnce?: boolean;
}

export type CommonFeedObjectUserUniqueUpdate = Partial<
  Pick<
    CommonFeedObjectUserUnique,
    "lastSeen" | "updatedAt" | "count" | "seenOnce"
  >
>;
