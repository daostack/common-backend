import { Timestamp } from "firebase-admin/firestore";
import { FeedObjectTypes } from "./commons";

export type InboxItemFeedItemData =
  | {
      feedItemType: FeedObjectTypes.Discussion;
      discussionId: string;
    }
  | {
      feedItemType: FeedObjectTypes.Proposal;
      proposalId: string;
      discussionId: string | null;
    }
  | {
      feedItemType: Exclude<
        FeedObjectTypes,
        FeedObjectTypes.Discussion | FeedObjectTypes.Proposal
      >;
    };

export type InboxItem = {
  itemId: string; // id of feedItemFollow or ChatChannel
  updatedAt: Timestamp;
  itemUpdatedAt: Timestamp;
  unread: boolean;
} & (
  | ({
      type: "FeedItemFollow";
      commonId: string;
    } & InboxItemFeedItemData)
  | {
      type: "ChatChannel";
    }
);

export interface InboxItemIndex {
  id: string;
}
