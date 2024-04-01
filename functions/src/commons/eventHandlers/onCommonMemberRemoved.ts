import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { FeedItemFollowsSubcollection } from "../../users/db/feedItemFollows/FeedItemFollowsSubcollection";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonFeedObjectUserUniqueSubcollection } from "../db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { inboxItemDb } from "../../users/db/inbox";
import {
  DbOperationType,
  runManagerTransactionBatch,
  whereOperation,
} from "../../util";
import { recalculateUserCommonCounts } from "../business/recalculateUserCommonCounts";
import { commonsDb } from "../db/common";
import { userMembershipsDb } from "../../users/db/memberships/UserMembershipsDb";
import { FieldValue } from "firebase-admin/firestore";

export const onCommonMemberRemoved = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_REMOVED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;
  const common = await commonsDb.get(commonId, true);

  await runManagerTransactionBatch(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;

    const userMemberships = await userMembershipsDb.get(
      { id: userId },
      false,
      dbConfig
    );
    if (userMemberships) {
      await userMembershipsDb.update(
        { id: userId },
        {
          [`commons.${commonId}`]: FieldValue.delete(),
        },
        dbConfig
      );
    }

    const followingFeedItems = (
      await whereOperation(
        dbConfig,
        FeedItemFollowsSubcollection(commonId).where("userId", "==", userId)
      )
    ).docs;

    await Promise.all(
      followingFeedItems.map(async (followingFeedItem) => {
        await Promise.all([
          feedItemFollowsDb.deleteByDocument(followingFeedItem, dbConfig),
          inboxItemDb.delete(userId, followingFeedItem.id, dbConfig),
        ]);
      })
    );

    const feedItemsUserUnique = (
      await whereOperation(
        dbConfig,
        CommonFeedObjectUserUniqueSubcollection(commonId).where(
          "userId",
          "==",
          userId
        )
      )
    ).docs;

    if (feedItemsUserUnique.length) {
      const promises = feedItemsUserUnique.map(async (feedItemUserUnique) => {
        return commonFeedObjectUserUniqueDb.delete(
          feedItemUserUnique.id,
          userId,
          commonId,
          dbConfig
        );
      });
      await Promise.all(promises);
    }

    await recalculateUserCommonCounts(
      {
        common,
        userId,
      },
      dbConfig
    );
  });
};
