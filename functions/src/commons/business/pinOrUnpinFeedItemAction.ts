import { Timestamp } from "firebase-admin/firestore";
import { governanceDb } from "../../governance/db";
import { ACTIONS } from "../../shared/enums";
import {
  PINNED_LIMIT,
  PinOrUnpinFeedItem,
  PIN_FEED_ITEM,
  UNPIN_FEED_ITEM,
} from "../../shared/schemas";
import { hasPermission } from "../../users/business";
import { CommonError } from "../../util/errors";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const pinOrUnpinFeedItemAction = async ({
  commonId,
  feedObjectId,
  pinOrUnpin,
  userId,
}: PinOrUnpinFeedItem) => {
  const commonMember = await CommonMembersSubcollectionDb.get(
    { commonId, userId },
    true
  );
  const common = await commonsDb.get(commonId, true);
  const governance = await governanceDb.get({ commonId }, true);

  hasPermission(
    {
      commonMember,
      circles: governance.circles,
      action: ACTIONS.PIN_OR_UNPIN_FEED_ITEMS,
    },
    true
  );

  const feedObject = await commonFeedDb.getByObjectId(
    feedObjectId,
    commonId,
    true
  );

  const pinnedFeedItems = common?.pinnedFeedItems || [];

  if (pinOrUnpin === PIN_FEED_ITEM) {
    if (pinnedFeedItems.length < PINNED_LIMIT) {
      if (pinnedFeedItems.find((item) => item.feedObjectId === feedObject.id))
        throw new CommonError(`Feed item ${feedObject.id} already pinned`);
      pinnedFeedItems.push({ pinnedAt: Timestamp.now(), feedObjectId });
      await commonsDb.update({ pinnedFeedItems }, commonId, true);
    } else {
      throw new CommonError(`Pinned item limit (${PINNED_LIMIT}) reached`);
    }
  }

  if (pinOrUnpin === UNPIN_FEED_ITEM) {
    if (!pinnedFeedItems.length)
      throw new CommonError(`No feed items to unpin`);
    if (!pinnedFeedItems.find((item) => item.feedObjectId === feedObject.id))
      throw new CommonError(`Feed item ${feedObject.id} is not pinned`);
    const updatedPinnedFeedItems = pinnedFeedItems.filter(
      (item) => item.feedObjectId !== feedObject.id
    );
    await commonsDb.update(
      { pinnedFeedItems: updatedPinnedFeedItems },
      commonId,
      true
    );
  }
};
