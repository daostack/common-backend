import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { FeedObjectTypes, IEvent } from "../../shared/interfaces";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import {
  AlreadyExistsError,
  DbOperationType,
  TransactionManagerOperationConfig,
  runManagerTransaction,
  whereOperation,
} from "../../util";
import { inboxItemDb } from "../../users/db/inbox";
import { FeedItemFollowsSubcollection } from "../../users/db/feedItemFollows/FeedItemFollowsSubcollection";
import { commonsDb } from "../db/common";
import { extractFeedItemDataForInbox } from "../../users/business/feedItemInbox";
import { updateHierarchyFollows } from "../business/updateHierarchyFollows";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { canAddFeedItemToInbox } from "../business/canAddFeedItemToInbox";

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
    const results = await Promise.allSettled([
      followFeedItemsForInbox(commonId, userId, dbConfig),
      followProjectFeedItem(commonId, userId, dbConfig),
      updateHierarchyFollows({ commonId, userId, isFollowing: true }, dbConfig),
    ]);
    if (results.some((result) => result.status === "rejected")) {
      throw new Error(
        `Failed to follow common ${commonId} for user ${userId} with results: ${JSON.stringify(
          results
        )}`
      );
    }
  });
};

async function followFeedItemsForInbox(
  commonId: string,
  userId: string,
  dbConfig: TransactionManagerOperationConfig
) {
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
      if (!feedItemData || feedItemData.isDeleted) return;
      try {
        const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
          feedItem.id,
          userId,
          commonId,
          false,
          dbConfig
        );
        const unread =
          !feedObjectUserUnique ||
          feedObjectUserUnique.count > 0 ||
          !feedObjectUserUnique.seen;
        const feedObjectType = feedItemData.data.type;
        const follow = await feedItemFollowsDb.add(
          {
            pushSubscribed: true,
            emailSubscribed: true,
            feedItemId: feedItem.id,
            commonId,
            type: feedObjectType,
          },
          userId,
          dbConfig
        );
        if (canAddFeedItemToInbox(feedItemData)) {
          await inboxItemDb.add(
            {
              type: "FeedItemFollow",
              itemId: follow.id,
              userId,
              commonId,
              itemUpdatedAt: feedItemData.updatedAt,
              unread,
              ...extractFeedItemDataForInbox(feedItemData),
            },
            dbConfig
          );
        }
      } catch (error) {
        if (error instanceof AlreadyExistsError) {
          return;
        }
        throw error;
      }
    })
  );
}

async function followProjectFeedItem(
  commonId: string,
  userId: string,
  dbConfig: TransactionManagerOperationConfig
) {
  const common = await commonsDb.get(commonId, false, dbConfig);
  if (!common?.directParent?.commonId) return;

  const projectFeedItem = await whereOperation(
    dbConfig,
    CommonFeedSubcollection(common.directParent.commonId)
      .where("data.type", "==", FeedObjectTypes.Project)
      .where("data.id", "==", commonId)
  ).then((querySnapshot) => querySnapshot.docs[0]?.data());

  if (!projectFeedItem || projectFeedItem.isDeleted) return;

  try {
    await feedItemFollowsDb.add(
      {
        pushSubscribed: true,
        emailSubscribed: true,
        feedItemId: projectFeedItem.id,
        commonId: common.directParent.commonId,
        type: projectFeedItem.data.type,
      },
      userId,
      dbConfig
    );
  } catch (error) {
    if (!(error instanceof AlreadyExistsError)) {
      throw error;
    }
  }
}
