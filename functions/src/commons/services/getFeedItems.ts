import { Timestamp, FieldPath } from "firebase-admin/firestore";
import { CommonFeedObject } from "../../shared/interfaces";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { isNil } from "lodash";
import { commonsDb } from "../db/common";
import { CommonError } from "../../util/errors";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { PinnedFeedItem } from "../../shared/schemas";
import { isDefined } from "../../util/isDefined";
import { commonFeedDb } from "../db/commonFeed";

export const getFeedItems = async ({
  commonId,
  startAfter,
  feedItemId,
  limit = 10,
  userId = "",
  includeSubCommonsFeedItems,
}: {
  commonId: string;
  startAfter?: Timestamp;
  limit?: number;
  userId?: string;
  feedItemId?: string;
  includeSubCommonsFeedItems: boolean;
}): Promise<{
  data: {
    feedItems: CommonFeedObject[];
  };
  firstDocTimestamp: Timestamp | null;
  lastDocTimestamp: Timestamp | null;
  hasMore: boolean;
}> => {
  if (includeSubCommonsFeedItems && isNil(userId)) {
    throw new CommonError(
      "User must authenticate when including sub commons feed items",
    );
  }

  let directSubcommonsIds: string[] = [];
  let query;

  if (includeSubCommonsFeedItems) {
    directSubcommonsIds = (
      await db
        .collectionGroup(COLLECTIONS.Commons)
        .where("directParent.commonId", "==", commonId)
        .get()
    ).docs.map((doc) => doc.id);
  }

  const desiredFeedItem = feedItemId
    ? await commonFeedDb.getByObjectId(feedItemId, commonId, true)
    : undefined;

  query = includeSubCommonsFeedItems
    ? db.collectionGroup(SUBCOLLECTIONS.CommonFeed).where(
        FieldPath.documentId(),
        "in",
        [...directSubcommonsIds, commonId].map(
          (id) => `${COLLECTIONS.Commons}/${id}/${SUBCOLLECTIONS.CommonFeed}`,
        ),
      )
    : CommonFeedSubcollection(commonId);

  if (desiredFeedItem) {
    query = query.where("updatedAt", ">=", desiredFeedItem.updatedAt);
  }

  query = query.where("isDeleted", "==", false).orderBy("updatedAt", "desc");

  if (startAfter) {
    query = query.startAfter(startAfter);
  }

  if (!desiredFeedItem && limit !== undefined) {
    query = query.limit(limit);
  }

  const feedItems = (await query.get()).docs.map((item) => {
    const commonId = item.ref.parent.parent?.id as string;
    const data = item.data() as CommonFeedObject;
    return { ...data, commonId };
  });

  const pinnedFeedItemsCache: Record<string, PinnedFeedItem[]> = {};

  const filteredFeedItems: CommonFeedObject[] = (
    await Promise.all(
      feedItems.map(async (item) => {
        let commonFeedItems = pinnedFeedItemsCache[item.commonId];

        if (isNil(commonFeedItems)) {
          commonFeedItems =
            (await commonsDb.get(item.commonId, true))?.pinnedFeedItems ?? [];
          pinnedFeedItemsCache[item.commonId] = commonFeedItems;
        }
        const commonMember = await CommonMembersSubcollectionDb.get(
          { commonId: item.commonId, userId },
          false,
        );

        if (
          commonFeedItems.some(
            (pinnedItem) => pinnedItem.feedObjectId === item.id,
          )
        )
          return undefined;

        if (!isNil(commonMember?.circleIds)) {
          if (item.circleVisibility.length === 0) {
            return item;
          } else if (
            item.circleVisibility.some(
              (circleId: string) => commonMember?.circleIds.includes(circleId),
            )
          ) {
            return item;
          }
        } else {
          if (item.circleVisibility.length === 0) {
            return item;
          }
        }
      }),
    )
  ).filter(isDefined);

  const firstDocTimestamp = feedItems[0]?.updatedAt || null;
  const lastDocTimestamp = feedItems[feedItems.length - 1]?.updatedAt || null;

  return {
    data: {
      feedItems: filteredFeedItems,
    },
    firstDocTimestamp,
    lastDocTimestamp,
    hasMore: feedItems.length === limit,
    ...(desiredFeedItem && {
      hasFeedItem: filteredFeedItems.some(
        (item) => item.id === desiredFeedItem.id,
      ),
    }),
  };
};
