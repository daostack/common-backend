import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { Common, CommonFeedObject } from "../../shared/interfaces";
import { inboxItemDb } from "../../users/db/inbox";
import {
  DbOperationType,
  runManagerTransaction,
  runTriggerMiddlewares,
} from "../../util";
import { commonFeedDb } from "../db/commonFeed";
import { commonsDb } from "../db/common";
import { Timestamp } from "firebase-admin/firestore";
import { checkForPublicItems } from "../business/checkForPublicItems";

export const onCommonFeedUpdated = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(
    `/${COLLECTIONS.Commons}/{commonId}/${SUBCOLLECTIONS.CommonFeed}/{feedItemId}`
  )
  .onUpdate((update, context) =>
    runTriggerMiddlewares(async () => {
      await updateDependentUpdatedAts(
        context.params.commonId,
        context.params.feedItemId,
        update
      );

      await updateDependentCommonPublicTracker(context.params.commonId, update);
    })
  );

async function updateDependentCommonPublicTracker(
  commonId: string,
  update: functions.Change<functions.firestore.QueryDocumentSnapshot>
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
  update: functions.Change<functions.firestore.QueryDocumentSnapshot>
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
              updatedAt: currFeedItem.updatedAt,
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
  if (common.directParent?.commonId) {
    const parentCommon = await commonsDb.get(
      common.directParent.commonId,
      true
    );
    const parentProjectFeedItem = await commonFeedDb.get(
      {
        id: common.id,
        commonId: parentCommon.id,
      },
      true
    );
    await commonFeedDb.update(
      {
        updatedAt: Timestamp.fromMillis(
          Math.max(
            currFeedItem.updatedAt.toMillis(),
            parentProjectFeedItem.updatedAt.toMillis()
          )
        ),
      },
      common.id,
      parentCommon.id,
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
