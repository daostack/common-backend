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
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
  runManagerTransactionBatch,
  updateOperation,
} from "../../util";
import { commonFeedDb } from "../db/commonFeed";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { v4 } from "uuid";
import { userDb } from "../../users/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonFeedObjectUserUniqueSubcollection } from "../db/CommonFeedObjectUserUnique/CommonFeedObjectUserUniqueSubcollection";
import { getUserDisplayName } from "../../util/user";
import { recalculateUserCommonCounts } from "../business/recalculateUserCommonCounts";
import { syncDiscussionToNotion } from "../../notion/business/syncDiscussion";

export const onFeedItemDeleted = async (
  event: Extract<IEvent, { type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED }>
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
    decrementStreamCounts(commonId),
    ...(feedObject ? [deleteNotionPage({ commonId, feedObject })] : []),
  ]);

  await commonsDb.update(
    {
      hasPublicItems: await checkForPublicItems(commonId),
    },
    commonId
  );

  if (event.data?.sourceAction === "delete") {
    await addSystemMessage({
      commonId,
      feedItemId,
      feedObject,
      event,
    });
  }

  if (feedObject) {
    await removeCommonFromDiscussion({
      commonId,
      feedObject,
    });
  }
};

async function removeCommonFromDiscussion({
  commonId,
  feedObject,
}: {
  commonId: string;
  feedObject: CommonFeedObject;
}) {
  let discussionId: string;
  if (feedObject?.data.type === FeedObjectTypes.Discussion) {
    discussionId = feedObject.data.id;
  } else {
    discussionId = feedObject.data.discussionId || "";
  }
  if (!discussionId) {
    return;
  }
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    const discussion = await discussionDb.getDiscussion(
      discussionId,
      false,
      dbConfig
    );
    if (!discussion) {
      return;
    }
    if (discussion.commonId === commonId) {
      if (discussion.linkedCommonIds.length === 0) {
        await discussionDb.deleteDiscussion(discussionId, dbConfig);
      } else {
        await updateOperation(
          dbConfig,
          discussionCollection.doc(discussionId),
          {
            commonId: discussion.linkedCommonIds[0],
            linkedCommonIds: discussion.linkedCommonIds.slice(1),
          }
        );
      }
    } else if (discussion.linkedCommonIds.includes(commonId)) {
      await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
        linkedCommonIds: discussion.linkedCommonIds.filter(
          (id) => id !== commonId
        ),
      });
    }
  });
}

async function addSystemMessage({
  commonId,
  feedItemId,
  feedObject,
  event,
}: {
  commonId: string;
  feedItemId: string;
  feedObject?: CommonFeedObject;
  event: IEvent;
}) {
  const generalDiscussion = await discussionCollection
    .where("commonId", "==", commonId)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussion.empty && feedObject && event.userId) {
    const discussion = generalDiscussion.docs[0].data();

    const user = await userDb.get(event.userId, false);

    const userName = getUserDisplayName(user);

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
    await runManagerTransactionBatch(async (manager) => {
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
}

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

async function decrementStreamCounts(commonId: string) {
  const common = await commonsDb.get(commonId, true);
  const rootCommon =
    common.rootCommonId && common.rootCommonId !== common.id
      ? await commonsDb.get(common.rootCommonId, true)
      : common;
  await runManagerTransactionBatch(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    const commonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId,
      },
      true,
      dbConfig
    );
    await Promise.all(
      commonMembers.map(async (commonMember) => {
        await recalculateUserCommonCounts(
          {
            common: rootCommon,
            userId: commonMember.userId,
          },
          dbConfig
        );
      })
    );
  });
}

async function deleteNotionPage({
  commonId,
  feedObject,
}: {
  commonId: string;
  feedObject: CommonFeedObject;
}) {
  if (feedObject?.data.type !== FeedObjectTypes.Discussion) {
    return;
  }
  const discussion = await discussionDb.unsafe_getDiscussion(
    feedObject.data.id,
    false
  );
  const common = await commonsDb.get(commonId, false);

  if (common && discussion?.notionByCommon?.[commonId]?.pageId) {
    await runManagerTransaction(async (manager) => {
      const dbConfig: DbOperationConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      };
      await syncDiscussionToNotion(
        { common, discussion, feedObject },
        dbConfig
      );
    });
  }
}
