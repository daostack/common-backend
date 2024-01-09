import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { FeedObjectTypes, IEvent } from "../../shared/interfaces";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import {
  DbOperationType,
  NotFoundError,
  TransactionManagerOperationConfig,
  runManagerTransaction,
  whereOperation,
} from "../../util";
import { commonsDb } from "../db/common";
import { inboxItemDb } from "../../users/db/inbox";
import { updateHierarchyFollows } from "../business/updateHierarchyFollows";

export const onCommonUnfollowed = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.USER_UNFOLLOWED_COMMON }
) => {
  const { objectId: commonId, userId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    const results = await Promise.allSettled([
      unfollowProjectFeedItem(commonId, userId, dbConfig),
      updateHierarchyFollows(
        { commonId, userId, isFollowing: false },
        dbConfig
      ),
    ]);
    if (results.some((result) => result.status === "rejected")) {
      throw new Error(
        `Failed to unfollow common ${commonId} for user ${userId} with results: ${JSON.stringify(
          results
        )}`
      );
    }
  });
};

async function unfollowProjectFeedItem(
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

  if (!projectFeedItem) return;

  try {
    const followDoc = await feedItemFollowsDb.delete(
      projectFeedItem.id,
      userId,
      dbConfig
    );
    await inboxItemDb.delete(userId, followDoc.id, dbConfig);
  } catch (error) {
    if (!(error instanceof NotFoundError)) {
      throw error;
    }
  }
}
