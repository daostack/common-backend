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
import { db } from "../../settings";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { getHierarchicalCommonMembership } from "../../util/getHierarchicalCommonMembership";
import { DbOperationType } from "../../util";
import { createSystemMessagesOnFeedItemCreated } from "../business/createSystemMessagesOnFeedItemCreated";

export const onNewFeedItemCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.NEW_FEED_ITEM_CREATED }
) => {
  const { objectIds = [], userId } = event;

  const [commonId, feedItemId] = objectIds;

  if (isNil(commonId) || isNil(feedItemId) || isNil(userId)) return;

  const feedItem = await commonFeedDb.getByObjectId(feedItemId, commonId, true);

  const promises: Promise<any>[] = [];
  promises.push(
      createFollows(feedItem, commonId, userId),
      createSystemMessagesOnFeedItemCreated(commonId, feedItemId),
  );
  if (
    feedItem.data.type === FeedObjectTypes.Discussion ||
    feedItem.data.type === FeedObjectTypes.Proposal
  ) {
    promises.push(increaseStreamCount(commonId));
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
  userId: string
) {
  const follow = await feedItemFollowsDb.add(
    {
      type: feedItem.data.type,
      feedItemId: feedItem.id,
      emailSubscribed: true,
      pushSubscribed: true,
      commonId,
    },
    userId
  );

  if (follow) {
    await db.runTransaction(async (transaction) => {
      await inboxItemDb.transactional.add(
        {
          type: "FeedItemFollow",
          itemId: follow.id,
          userId,
          updatedAt: feedItem.updatedAt,
        },
        { transaction }
      );
    });
  }
}

async function increaseStreamCount(commonId: string) {
  const members = await CommonMembersSubcollectionDb.getMany(
    { commonId },
    true
  );
  await Promise.all(
    members.map(async ({ userId }) => {
      return db.runTransaction(async (transaction) => {
        const dbConfig = {
          type: DbOperationType.Transaction,
          transaction,
        } as const;
        const memberships = await getHierarchicalCommonMembership(
          userId,
          commonId,
          dbConfig
        );
        return Promise.all(
          memberships.map(async (membership) => {
            const currentAllUnreadCount =
              membership.member.allStreamsUnreadCount || 0;

            await CommonMembersSubcollectionDb.transactional.update({
              transaction,
              commonMemberId: membership.member.id,
              commonId: membership.commonId,
              update: {
                allStreamsUnreadCount: currentAllUnreadCount + 1,
                ...(membership.commonId === commonId && {
                  streamsUnreadCount:
                    (membership.member.streamsUnreadCount || 0) + 1,
                }),
              },
            });
          })
        );
      });
    })
  );
}
