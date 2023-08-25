import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { inboxItemDb } from "../../users/db/inbox";
import { db } from "../../settings";
import { createSystemMessagesOnFeedItemCreated } from "../business/createSystemMessagesOnFeedItemCreated";
import { commonsDb } from "../db/common";

export const onNewFeedItemCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.NEW_FEED_ITEM_CREATED }
) => {
  const { objectIds = [], userId } = event;

  const [commonId, feedItemId] = objectIds;

  if (isNil(commonId) || isNil(feedItemId) || isNil(userId)) return;

  const feedItem = await commonFeedDb.getByObjectId(feedItemId, commonId, true);

  const follow = await feedItemFollowsDb.add(
    {
      type: feedItem.data.type,
      feedItemId: feedItem.id,
      emailSubscribed: true,
      pushSubscribed: true,
      commonId,
    },
    userId
  );

  if (follow) {
    await db.runTransaction(async (transaction) => {
      await inboxItemDb.transactional.add(
        {
          type: "FeedItemFollow",
          itemId: follow.id,
          userId,
          updatedAt: feedItem.updatedAt,
        },
        { transaction }
      );
    });
  }

  if (feedItem.circleVisibility.length === 0) {
    await commonsDb.update(
      {
        hasPublicItems: true,
      },
      commonId
    );
  }

  await createSystemMessagesOnFeedItemCreated(commonId, feedItemId);
};
