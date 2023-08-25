import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { checkForPublicItems } from "../business/checkForPublicItems";

export const onFeedItemDeleted = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED }
) => {
  const { objectIds = [] } = event;

  const [commonId, feedItemId] = objectIds;
  if (isNil(commonId) || isNil(feedItemId)) return;

  await Promise.all([removePinnedFeedItem(commonId, feedItemId)]);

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
