import {
  CommonFeedObject,
  FeedObjectTypes,
  InboxItemFeedItemData,
} from "../../shared/interfaces";

export function extractFeedItemDataForInbox(
  feedItemData: CommonFeedObject
): InboxItemFeedItemData {
  const feedObjectType = feedItemData.data.type;
  if (feedObjectType === FeedObjectTypes.Discussion) {
    return {
      feedItemType: feedObjectType,
      discussionId: feedItemData.data.id,
    };
  } else if (feedObjectType === FeedObjectTypes.Proposal) {
    return {
      feedItemType: feedObjectType,
      discussionId: feedItemData.data.discussionId,
      proposalId: feedItemData.data.id,
    };
  }

  return {
    feedItemType: feedObjectType,
  };
}
