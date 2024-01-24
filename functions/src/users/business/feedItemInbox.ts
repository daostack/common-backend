import { canAddFeedItemToInbox } from "../../commons/business/canAddFeedItemToInbox";
import {
  CommonFeedObject,
  FeedObjectTypes,
  InboxItemFeedItemData,
} from "../../shared/interfaces";

export function extractFeedItemDataForInbox(
  feedItem: CommonFeedObject
): InboxItemFeedItemData {
  const feedObjectType = feedItem.data.type;
  if (canAddFeedItemToInbox(feedItem)) {
    if (feedObjectType === FeedObjectTypes.Discussion) {
      return {
        feedItemType: feedObjectType,
        discussionId: feedItem.data.id,
      };
    } else if (feedObjectType === FeedObjectTypes.Proposal) {
      return {
        feedItemType: feedObjectType,
        discussionId: feedItem.data.discussionId,
        proposalId: feedItem.data.id,
      };
    }
  }

  throw new Error(`Invalid feed object type: ${feedObjectType}`);
}
