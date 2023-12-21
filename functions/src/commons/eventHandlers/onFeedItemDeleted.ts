import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { CommonFeedObject, IEvent } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { checkForPublicItems } from "../business/checkForPublicItems";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { incrementMemberStreamCounts } from "../business/incrementMemberStreamCounts";
import { db } from "../../settings";
import { DbOperationType } from "../../util";
import { isFeedObjectVisibleToMember } from "../business/isFeedObjectVisibleToMember";
import { commonFeedDb } from "../db/commonFeed";

export const onFeedItemDeleted = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED }
) => {
  const { objectIds = [] } = event;

  const [commonId, feedItemId] = objectIds;
  if (isNil(commonId) || isNil(feedItemId)) return;

  const feedObject = await commonFeedDb.unsafe_getByObjectId(
    feedItemId,
    commonId,
    false
  );

  await Promise.all([
    removePinnedFeedItem(commonId, feedItemId),
    ...(feedObject ? [decrementStreamCounts(commonId, feedObject)] : []),
  ]);

  await commonsDb.update(
    {
      hasPublicItems: await checkForPublicItems(commonId),
    },
    commonId
  );
};

async function removePinnedFeedItem(commonId: string, feedItemId: string) {
  const common = await commonsDb.get(commonId, false);
  const pinnedFeedItems = common?.pinnedFeedItems || [];
  const feedItemWasPinned = pinnedFeedItems.some(
    (pinned) => pinned.feedObjectId === feedItemId
  );
  if (feedItemWasPinned) {
    await commonsDb.update(
      {
        pinnedFeedItems: pinnedFeedItems.filter(
          (pinned) => pinned.feedObjectId !== feedItemId
        ),
      },
      commonId
    );
  }
}

async function decrementStreamCounts(
  commonId: string,
  commonFeedObject: CommonFeedObject
) {
  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;

    const commonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId,
      },
      true,
      dbConfig
    );

    await Promise.all(
      commonMembers.map(async (member) => {
        const streamUnreadCount =
          (member.unreadCountByStream || {})[commonFeedObject.id] || 0;
        if (!isFeedObjectVisibleToMember(commonFeedObject, member)) {
          return;
        }

        const streamIncrement = streamUnreadCount === 1 ? -1 : 0;
        const messageUnreadCountIncrement = -1 * streamUnreadCount;
        await incrementMemberStreamCounts(
          {
            commonId,
            member,
            streamUnreadIncrement: streamIncrement,
            messageUnreadCountIncrement,
            commonFeedObjectId: commonFeedObject.id,
          },
          dbConfig
        );
      })
    );
  });
}
