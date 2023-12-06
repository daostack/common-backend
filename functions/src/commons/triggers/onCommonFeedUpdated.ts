import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import {
  Common,
  CommonFeedObject,
  FeedObjectTypes,
} from "../../shared/interfaces";
import { inboxItemDb } from "../../users/db/inbox";
import {
  DbOperationType,
  runManagerTransaction,
  runTriggerMiddlewares,
} from "../../util";
import { commonFeedDb } from "../db/commonFeed";
import { commonsDb } from "../db/common";
import { QueryDocumentSnapshot, Timestamp } from "firebase-admin/firestore";
import { checkForPublicItems } from "../business/checkForPublicItems";
import { Change, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";

export const onCommonFeedUpdated = onDocumentUpdated(
  {
    document: `/${COLLECTIONS.Commons}/{commonId}/${SUBCOLLECTIONS.CommonFeed}/{feedItemId}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      try {
        await updateDependentUpdatedAts(
          event.params.commonId,
          event.params.feedItemId,
          event.data
        );
        await updateDependentCommonPublicTracker(
          event.params.commonId,
          event.data
        );
      } catch (error) {
        logger.error("Error onCommonFeedUpdated trigger", {
          error,
        });
      }
    })
);

async function updateDependentCommonPublicTracker(
  commonId: string,
  update: Change<QueryDocumentSnapshot>
) {
  const { circleVisibility: circleVisibilityBefore } =
    update.before.data() as CommonFeedObject;
  const { circleVisibility: circleVisibilityAfter } =
    update.after.data() as CommonFeedObject;

  const isVisibilitySame =
    new Set(circleVisibilityBefore).size === circleVisibilityBefore.length &&
    new Set(circleVisibilityAfter).size === circleVisibilityAfter.length &&
    new Set([...circleVisibilityBefore, ...circleVisibilityAfter]).size ===
      circleVisibilityBefore.length;

  if (isVisibilitySame) return;

  await commonsDb.update(
    {
      hasPublicItems:
        circleVisibilityAfter.length === 0
          ? true
          : await checkForPublicItems(commonId),
    },
    commonId
  );
}

async function updateDependentUpdatedAts(
  commonId: string,
  feedItemId: string,
  update: Change<QueryDocumentSnapshot>
) {
  const prevFeedItem = update.before.data() as CommonFeedObject;
  const currFeedItem = update.after.data() as CommonFeedObject;
  if (currFeedItem.updatedAt === prevFeedItem.updatedAt) return;

  const promises: Promise<any>[] = [];
  promises.push(updateFeedItemAndInbox(commonId, feedItemId, currFeedItem));

  const common = await commonsDb.get(commonId, true);
  promises.push(updateParentProjectFeedItem(common, currFeedItem));
  await Promise.all(promises);
}

async function updateFeedItemAndInbox(
  commonId: string,
  feedItemId: string,
  currFeedItem: CommonFeedObject
) {
  const commonMembers = await CommonMembersSubcollectionDb.getMany({
    commonId,
  });

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;

    await Promise.all(
      commonMembers.map(async (member) => {
        const feedItemFollow = await feedItemFollowsDb.get(
          feedItemId,
          member.userId,
          false,
          dbConfig
        );
        if (!feedItemFollow) {
          return;
        }

        const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
          currFeedItem.id,
          member.userId,
          commonId,
          false,
          dbConfig
        );
        const unread =
          !feedObjectUserUnique ||
          feedObjectUserUnique.count > 0 ||
          !feedObjectUserUnique.seen;

        await Promise.all([
          feedItemFollowsDb.update(
            {
              lastActivity: currFeedItem.updatedAt,
            },
            feedItemId,
            member.userId,
            true,
            dbConfig
          ),
          inboxItemDb.update(
            {
              itemId: feedItemFollow.id,
              userId: member.userId,
              unread,
              itemUpdatedAt: currFeedItem.updatedAt,
            },
            dbConfig
          ),
        ]);
      })
    );
  });
}

async function updateParentProjectFeedItem(
  common: Common,
  currFeedItem: CommonFeedObject
) {
  logger.info("Updating parent project feed item", {
    directParent: common.directParent,
  });
  if (common.directParent?.commonId) {
    const parentCommon = await commonsDb.get(
      common.directParent.commonId,
      false
    );
    if (!parentCommon) return;
    logger.info("Updating parent project feed item", {
      id: common.id,
      commonId: parentCommon.id,
      type: FeedObjectTypes.Project,
    });
    const parentProjectFeedItem = await commonFeedDb.get(
      {
        id: common.id,
        commonId: parentCommon.id,
        type: FeedObjectTypes.Project,
      },
      false
    );
    if (!parentProjectFeedItem) return;
    logger.info("Found parent project feed item", {
      parentProjectFeedItem,
    });
    await commonFeedDb.updateByObjectId(
      {
        updatedAt: Timestamp.fromMillis(
          Math.max(
            currFeedItem.updatedAt.toMillis(),
            parentProjectFeedItem.updatedAt.toMillis()
          )
        ),
      },
      parentCommon.id,
      parentProjectFeedItem.id,
      false
    );
    await commonsDb.update(
      {
        lastActivity: Timestamp.fromMillis(
          Math.max(
            currFeedItem.updatedAt.toMillis(),
            parentProjectFeedItem.updatedAt.toMillis()
          )
        ),
      },
      common.id,
      true
    );
  }
}
