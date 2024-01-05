import { CommonFeedObject, FeedObjectTypes } from "../../shared/interfaces";

export function canAddFeedItemToInbox(feedObject: CommonFeedObject) {
  return (
    feedObject.data.type === FeedObjectTypes.Discussion ||
    feedObject.data.type === FeedObjectTypes.Proposal
  );
}
