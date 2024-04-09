import { isNil } from "lodash";
import { EVENT_TYPES, SUBCOLLECTIONS } from "../../shared/enums";
import {
  CommonFeedObject,
  FeedItemFollow,
  IEvent,
} from "../../shared/interfaces";
import {
  AlreadyExistsError,
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
  whereOperation,
} from "../../util";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { db } from "../../settings";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { inboxItemDb } from "../../users/db/inbox";
import { canAddFeedItemToInbox } from "../business/canAddFeedItemToInbox";
import { extractFeedItemDataForInbox } from "../../users/business/feedItemInbox";

export const onFeedItemMoved = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_FEED_ITEM_MOVED }
) => {
  const { objectIds = [] } = event;

  const [sourceCommonId, sourceFeedItemId, targetCommonId, newFeedItemId] =
    objectIds;
  if (isNil(sourceFeedItemId) || isNil(newFeedItemId)) return;

  const [sourceFeedItem, newFeedItem] = await Promise.all([
    commonFeedDb.unsafe_getByObjectId(sourceFeedItemId, sourceCommonId, false),
    commonFeedDb.unsafe_getByObjectId(newFeedItemId, targetCommonId, false),
  ]);

  if (!sourceFeedItem || !newFeedItem) return;

  await updateFeedItemFollows({
    sourceFeedItem,
    targetCommonId,
    newFeedItem,
  });
};

async function updateFeedItemFollows({
  sourceFeedItem,
  targetCommonId,
  newFeedItem,
}: {
  sourceFeedItem: CommonFeedObject;
  targetCommonId: string;
  newFeedItem: CommonFeedObject;
}) {
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };

    const followsSnap = (await whereOperation(
      dbConfig,
      db
        .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
        .where("feedItemId", "==", sourceFeedItem.id)
    )) as FirebaseFirestore.QuerySnapshot<FeedItemFollow>;

    await Promise.all(
      followsSnap.docs.map(async (followDoc) => {
        const follow = followDoc.data();
        await feedItemFollowsDb.deleteByDocument(followDoc, dbConfig);
        await inboxItemDb.delete(follow.userId, followDoc.id, dbConfig);
        try {
          const newFollow = await feedItemFollowsDb.add(
            {
              pushSubscribed: true,
              emailSubscribed: true,
              feedItemId: newFeedItem.id,
              commonId: targetCommonId,
              type: follow.type,
            },
            follow.userId,
            dbConfig
          );
          const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
            newFeedItem.id,
            follow.userId,
            targetCommonId,
            false,
            dbConfig
          );
          const unread =
            !feedObjectUserUnique ||
            feedObjectUserUnique.count > 0 ||
            !feedObjectUserUnique.seen;
          if (canAddFeedItemToInbox(newFeedItem)) {
            await inboxItemDb.add(
              {
                type: "FeedItemFollow",
                itemId: newFollow.id,
                commonId: targetCommonId,
                userId: newFollow.userId,
                itemUpdatedAt: newFeedItem.updatedAt,
                unread,
                ...extractFeedItemDataForInbox(newFeedItem),
              },
              dbConfig
            );
          }
        } catch (error) {
          if (!(error instanceof AlreadyExistsError)) {
            throw error;
          }
        }
      })
    );
  });
}
