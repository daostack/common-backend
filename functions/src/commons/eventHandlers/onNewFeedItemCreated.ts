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
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { incrementMemberStreamCounts } from "../business/incrementMemberStreamCounts";
import { isFeedObjectVisibleToMember } from "../business/isFeedObjectVisibleToMember";

export const onNewFeedItemCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.NEW_FEED_ITEM_CREATED }
) => {
  const { objectIds = [], userId } = event;

  const [commonId, feedItemId] = objectIds;

  if (isNil(commonId) || isNil(feedItemId) || isNil(userId)) return;

  const feedItem = await commonFeedDb.getByObjectId(feedItemId, commonId, true);

  const promises: Promise<any>[] = [];
  promises.push(
    updateMemberStreamCountsOnNewFeedItem({
      commonId,
      commonFeedObject: feedItem,
    }).then(() => createFollows(feedItem, commonId, userId)),
    createSystemMessagesOnFeedItemCreated(commonId, feedItemId)
  );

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
        } catch (error) {
          if (!(error instanceof AlreadyExistsError)) {
            throw error;
          }
        }
      })
    );
  });
}

type IncreaseMemberStreamCountsArgs = {
  commonId: string;
  commonFeedObject: CommonFeedObject;
};
async function updateMemberStreamCountsOnNewFeedItem(
  args: IncreaseMemberStreamCountsArgs
) {
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    const { commonId, commonFeedObject } = args;
    if (
      !commonFeedObject.data.discussionId &&
      commonFeedObject.data.type !== FeedObjectTypes.Discussion
    ) {
      return;
    }
    const commonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId,
      },
      true,
      dbConfig
    );

    await Promise.all(
      commonMembers.map(async (member) => {
        if (!isFeedObjectVisibleToMember(commonFeedObject, member)) {
          return;
        }
        const streamUnreadCount =
          (member.unreadCountByStream || {})[commonFeedObject.id] || 0;
        const streamIncrement = streamUnreadCount > 0 ? 0 : 1;

        await incrementMemberStreamCounts(
          {
            commonId,
            member,
            streamUnreadIncrement: streamIncrement,
            messageUnreadCountIncrement: 0,
            commonFeedObjectId: commonFeedObject.id,
          },
          dbConfig
        );
      })
    );
  });
}
