import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { FeedItemFollowsSubcollection } from "../../users/db/feedItemFollows/FeedItemFollowsSubcollection";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonFeedObjectUserUniqueSubcollection } from "../db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { inboxItemDb } from "../../users/db/inbox";
import {
  DbOperationType,
  runManagerTransaction,
  whereOperation,
} from "../../util";

export const onCommonMemberRemoved = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_REMOVED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;

    const followingFeedItems = await whereOperation(
      dbConfig,
      FeedItemFollowsSubcollection(commonId).where("userId", "==", userId)
    ).then((snapshot) => snapshot.docs);

    await Promise.all(
      followingFeedItems.map(async (followingFeedItem) => {
        await Promise.all([
          feedItemFollowsDb.deleteByDocument(followingFeedItem, dbConfig),
          inboxItemDb.delete(userId, followingFeedItem.id, dbConfig),
        ]);
      })
    );
  });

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
