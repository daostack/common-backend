import { isNil } from "lodash";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import {
  CommonFeedObject,
  DiscussionMessageOwnerType,
  FeedObjectTypes,
  IEvent,
  SystemDiscussionMessageType,
} from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { checkForPublicItems } from "../business/checkForPublicItems";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { incrementMemberStreamCounts } from "../business/incrementMemberStreamCounts";
import { db } from "../../settings";
import { DbOperationType, runManagerTransaction } from "../../util";
import { isFeedObjectVisibleToMember } from "../business/isFeedObjectVisibleToMember";
import { commonFeedDb } from "../db/commonFeed";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { v4 } from "uuid";
import { userDb } from "../../users/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonFeedObjectUserUniqueSubcollection } from "../db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";

export const onFeedItemDeleted = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED }
) => {
  const { objectIds = [] } = event;

  const [commonId, feedItemId] = objectIds;
  if (isNil(commonId) || isNil(feedItemId)) return;

  const feedObject = await commonFeedDb.unsafe_getByObjectId(
    feedItemId,
    commonId,
    false
  );

  await Promise.all([
    removePinnedFeedItem(commonId, feedItemId),
    ...(feedObject ? [decrementStreamCounts(commonId, feedObject)] : []),
  ]);

  await commonsDb.update(
    {
      hasPublicItems: await checkForPublicItems(commonId),
    },
    commonId
  );

  const generalDiscussion = await discussionCollection
    .where("commonId", "==", commonId)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussion.empty && feedObject && event.userId) {
    const discussion = generalDiscussion.docs[0].data();

    const user = await userDb.get(event.userId, false);

    const userName =
      user?.displayName ??
      `${user?.firstName} ${user?.lastName}` ??
      user?.email ??
      user?.phoneNumber ??
      "User";

    let title = "Stream";
    if (feedObject.data.type === FeedObjectTypes.Discussion) {
      const discussion = await discussionDb.getDiscussion(
        feedObject.data.id,
        true
      );
      if (discussion.predefinedType === DISCUSSION_PREDEFINED_TYPES.HOME) {
        return;
      }
      title = discussion.title;
    }

    if (feedObject.data.type === FeedObjectTypes.Proposal) {
      const proposal = await proposalsDb.get(feedObject.data.id, true);
      title = proposal.data.args.title;
    }

    const text = [
      {
        type: "paragraph",
        children: [
          { text: `${title} was deleted by ` },
          {
            type: "mention",
            displayName: userName,
            userId: event.userId,
            children: [{ text: "" }],
          },
        ],
      },
    ];

    await discussionMessageDb.addDiscussionMessage({
      commonId,
      discussionId: discussion.id,
      ownerName: "System",
      ownerAvatar: "",
      text: JSON.stringify(text),
      mentions: [event.userId],
      ownerType: DiscussionMessageOwnerType.System,
      systemMessageType: SystemDiscussionMessageType.FeedItemDeleted,
      systemMessageData: {
        feedItemId,
        feedItemType: feedObject.data.type,
        feedItemDataId: feedObject.data.id,
        commonId,
        userId: event.userId,
      },
      id: v4(),
      hasUncheckedItems: false,
    });

    const userStatuses = await CommonFeedObjectUserUniqueSubcollection(commonId)
      .where("feedObjectId", "==", feedItemId)
      .get();
    await runManagerTransaction(async (manager) => {
      const dbConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;
      await Promise.all(
        userStatuses.docs.map(async (userStatus) => {
          const userStatusData = userStatus.data();
          await commonFeedObjectUserUniqueDb.delete(
            feedItemId,
            userStatusData.userId,
            commonId,
            dbConfig
          );
        })
      );
    });
  }
};

async function removePinnedFeedItem(commonId: string, feedItemId: string) {
  const common = await commonsDb.get(commonId, false);
  const pinnedFeedItems = common?.pinnedFeedItems || [];
  const feedItemWasPinned = pinnedFeedItems.some(
    (pinned) => pinned.feedObjectId === feedItemId
  );
  if (feedItemWasPinned) {
    await commonsDb.update(
      {
        pinnedFeedItems: pinnedFeedItems.filter(
          (pinned) => pinned.feedObjectId !== feedItemId
        ),
      },
      commonId
    );
  }
}

async function decrementStreamCounts(
  commonId: string,
  commonFeedObject: CommonFeedObject
) {
  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;

    const commonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId,
      },
      true,
      dbConfig
    );

    await Promise.all(
      commonMembers.map(async (member) => {
        const streamUnreadCount =
          (member.unreadCountByStream || {})[commonFeedObject.id] || 0;
        if (!isFeedObjectVisibleToMember(commonFeedObject, member)) {
          return;
        }

        const streamIncrement = streamUnreadCount === 1 ? -1 : 0;
        const messageUnreadCountIncrement = -1 * streamUnreadCount;
        await incrementMemberStreamCounts(
          {
            commonId,
            member,
            streamUnreadIncrement: streamIncrement,
            messageUnreadCountIncrement,
            commonFeedObjectId: commonFeedObject.id,
          },
          dbConfig
        );
      })
    );
  });
}
