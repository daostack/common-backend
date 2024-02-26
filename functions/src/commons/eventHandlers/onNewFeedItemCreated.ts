import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import {
  CommonFeedObject,
  FeedObjectTypes,
  IEvent,
} from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { inboxItemDb } from "../../users/db/inbox";
import { createSystemMessagesOnFeedItemCreated } from "../business/createSystemMessagesOnFeedItemCreated";
import {
  AlreadyExistsError,
  DbOperationType,
  runManagerTransaction,
  whereOperation,
} from "../../util";
import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection";
import { commonsDb } from "../db/common";
import { extractFeedItemDataForInbox } from "../../users/business/feedItemInbox";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { canAddFeedItemToInbox } from "../business/canAddFeedItemToInbox";
import { syncDiscussionToNotion } from "../../notion/business/syncDiscussion";
import { discussionDb } from "../../discussion/db";
import { governanceDb } from "../../governance/db";

export const onNewFeedItemCreated = async (
  event: Extract<IEvent, { type: EVENT_TYPES.NEW_FEED_ITEM_CREATED }>
) => {
  const { objectIds = [], userId } = event;

  const [commonId, feedItemId] = objectIds;

  if (isNil(commonId) || isNil(feedItemId) || isNil(userId)) return;

  const feedItem = await commonFeedDb.getByObjectId(feedItemId, commonId, true);

  const promises: Promise<any>[] = [];
  promises.push(
    createFollows(feedItem, commonId, userId),
    syncToNotion({ feedItem, commonId })
  );
  if (event.data?.sourceAction === "create") {
    promises.push(createSystemMessagesOnFeedItemCreated(commonId, feedItemId));
  }

  const results = await Promise.allSettled(promises);
  for (const result of results) {
    if (result.status === "rejected") {
      throw result.reason;
    }
  }
};

async function createFollows(
  feedItem: CommonFeedObject,
  commonId: string,
  ownerId: string
) {
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    const followerDocs = await whereOperation(
      dbConfig,
      CommonMembersSubcollection(commonId).where("isFollowing", "==", true)
    ).then((snapshot) => snapshot.docs);

    const userIds = new Set(followerDocs.map((doc) => doc.data().userId));
    userIds.add(ownerId);

    await Promise.all(
      [...userIds].map(async (userId) => {
        try {
          const follow = await feedItemFollowsDb.add(
            {
              type: feedItem.data.type,
              feedItemId: feedItem.id,
              emailSubscribed: true,
              pushSubscribed: true,
              commonId,
            },
            userId,
            dbConfig
          );

          if (feedItem.circleVisibility.length === 0) {
            await commonsDb.update(
              {
                hasPublicItems: true,
              },
              commonId
            );
          }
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
          if (canAddFeedItemToInbox(feedItem)) {
            await inboxItemDb.add(
              {
                type: "FeedItemFollow",
                itemId: follow.id,
                userId,
                commonId,
                itemUpdatedAt: feedItem.updatedAt,
                unread,
                ...extractFeedItemDataForInbox(feedItem),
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

async function syncToNotion({
  feedItem,
  commonId,
}: {
  feedItem: CommonFeedObject;
  commonId: string;
}) {
  if (feedItem.data.type !== FeedObjectTypes.Discussion) return;
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    const [discussion, common, governance] = await Promise.all([
      discussionDb.getDiscussion(feedItem.data.id, false),
      commonsDb.get(commonId, false, dbConfig),
      governanceDb.get({ commonId }, false),
    ]);
    if (!discussion || !common?.notion || !governance) return;
    const firstCircleId = Object.values(governance.circles)[0]?.id;
    const discussionVisibility =
      discussion.circleVisibilityByCommon?.[common.id] || [];
    if (
      discussionVisibility.length > 0 &&
      !discussionVisibility.includes(firstCircleId)
    ) {
      return;
    }
    await syncDiscussionToNotion({ discussion, common }, dbConfig);
  });
}
