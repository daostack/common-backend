import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { FeedObjectTypes, IEvent } from "../../shared/interfaces";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import {
  AlreadyExistsError,
  DbOperationType,
  runManagerTransaction,
  whereOperation,
} from "../../util";
import { inboxItemDb } from "../../users/db/inbox";
import { FeedItemFollowsSubcollection } from "../../users/db/feedItemFollows/FeedItemFollowsSubcollection";

export const onCommonFollowed = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.USER_FOLLOWED_COMMON }
) => {
  const { objectId: commonId, userId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    const feedItems = await whereOperation(
      dbConfig,
      CommonFeedSubcollection(commonId).where("data.type", "in", [
        FeedObjectTypes.Discussion,
        FeedObjectTypes.Proposal,
      ])
    ).then((querySnapshot) => querySnapshot.docs);
    const existingFollows = await whereOperation(
      dbConfig,
      FeedItemFollowsSubcollection(userId).where("commonId", "==", commonId)
    ).then((querySnapshot) => querySnapshot.docs);
    const existingFollowedItemsIds = new Set(
      existingFollows.map((doc) => doc.data().feedItemId)
    );
    await Promise.all(
      feedItems.map(async (feedItem) => {
        if (existingFollowedItemsIds.has(feedItem.id)) return;
        const feedItemData = feedItem.data();
        try {
          const follow = await feedItemFollowsDb.add(
            {
              pushSubscribed: true,
              emailSubscribed: true,
              feedItemId: feedItem.id,
              commonId,
              type: feedItemData.data.type,
            },
            userId,
            dbConfig
          );
          await inboxItemDb.add(
            {
              type: "FeedItemFollow",
              itemId: follow.id,
              userId,
              updatedAt: feedItemData.updatedAt,
            },
            dbConfig
          );
        } catch (error) {
          if (error instanceof AlreadyExistsError) {
            return;
          }
          throw error;
        }
      })
    );
  });
};
