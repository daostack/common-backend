import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";
import { commonsDb } from "../db/common";

export const checkForPublicItems = async (
  commonId: string
): Promise<boolean> => {
  const commonPinnedItemsIds =
    (await commonsDb.get(commonId, true))?.pinnedFeedItems?.map(
      (item) => item.feedObjectId
    ) ?? [];

  return !(
    await db
      .collectionGroup(SUBCOLLECTIONS.CommonFeed)
      .where("isDeleted", "==", false)
      .where("commonId", "==", commonId)
      .where("circleVisibility", "==", [])
      .where("id", "not-in", commonPinnedItemsIds)
      .get()
  ).empty;
};
