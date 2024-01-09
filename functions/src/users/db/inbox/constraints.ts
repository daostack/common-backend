import type { Except } from "type-fest";
import { FeedObjectTypes, InboxItem } from "../../../shared/interfaces";

export const getUniqueIndexId = (
  doc: InboxItem | Except<InboxItem, "updatedAt">
) => {
  if (doc.type === "FeedItemFollow") {
    if (doc.feedItemType === FeedObjectTypes.Discussion) {
      return `${doc.type}_${doc.feedItemType}_${doc.discussionId}`;
    } else if (doc.feedItemType === FeedObjectTypes.Proposal) {
      if (doc.discussionId !== null) {
        return `${doc.type}_${FeedObjectTypes.Discussion}_${doc.discussionId}`;
      }
      return `${doc.type}_${doc.feedItemType}_${doc.proposalId}`;
    }
  }
  return `${doc.type}_${doc.itemId}`;
};
