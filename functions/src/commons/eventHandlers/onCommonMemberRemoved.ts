import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { FeedItemFollowsSubcollection } from "../../users/db/feedItemFollows/FeedItemFollowsSubcollection";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonFeedObjectUserUniqueSubcollection } from "../db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { inboxItemDb } from "../../users/db/inbox";

export const onCommonMemberRemoved = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_REMOVED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  const followingFeedItems = (
    await FeedItemFollowsSubcollection(commonId)
      .where("userId", "==", userId)
      .get()
  ).docs;

  if (followingFeedItems.length) {
    const promises = followingFeedItems.map(async (followingFeedItem) => {
      try {
        const deletedFollowId = await feedItemFollowsDb.delete(
          followingFeedItem.id,
          userId
        );

        if (deletedFollowId) await inboxItemDb.delete(userId, deletedFollowId);

        return;
      } catch (err) {
        logger.error("An error occurred while deleting followingFeedItem", err);
      }
    });

    await Promise.all(promises);
  }

  const feedItemsUserUnique = (
    await CommonFeedObjectUserUniqueSubcollection(commonId)
      .where("userId", "==", userId)
      .get()
  ).docs;

  if (feedItemsUserUnique.length) {
    const promises = feedItemsUserUnique.map(async (feedItemUserUnique) => {
      try {
        return commonFeedObjectUserUniqueDb.delete(
          feedItemUserUnique.id,
          userId,
          commonId
        );
      } catch (err) {
        logger.error(
          "An error occurred while deleting feedItemUserUnique",
          err
        );
      }
    });

    await Promise.all(promises);
  }
};
