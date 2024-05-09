import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import {
  Discussion,
  DiscussionMessage,
  CommonFeedObject,
  DiscussionMessageOwnerType,
  CommonFeedObjectUpdate,
} from "../../shared/interfaces";
import { COLLECTIONS } from "../../shared/enums";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { proposalsDb } from "../../proposals/db/proposals";
import { discussionMessageCollection } from "../db/discussionMessage";
import { FieldValue } from "firebase-admin/firestore";
import { isEqual } from "lodash";
import { commonsDb } from "../../commons/db/common";
import { syncDiscussionToNotion } from "../../notion/business/syncDiscussion";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { getDiscussionFeedItems } from "../../commons/business/getFeedItems";

/**
 * This function is triggered when a discussion is updated.
 * It updates the dependent documents in an idempotent way.
 */
export const onDiscussionUpdated = onDocumentUpdated(
  {
    document: `/${COLLECTIONS.Discussion}/{id}`,
  },
  async (event) => {
    if (!event.data) return;
    const currDiscussion = event.data.after.data() as Discussion;
    const prevDiscussion = event.data.before.data() as Discussion;

    const promises: Promise<any>[] = [updateDependentProposal(currDiscussion)];

    const feedItems = await getDiscussionFeedItems(currDiscussion, {
      type: DbOperationType.NonAtomic,
    });

    for (const [feedItem, commonId] of feedItems) {
      if (!feedItem) continue;
      promises.push(
        updateDependentFeedItem(
          feedItem,
          commonId,
          prevDiscussion,
          currDiscussion
        )
      );
    }

    if (
      currDiscussion.title !== prevDiscussion.title ||
      currDiscussion.message !== prevDiscussion.message ||
      currDiscussion.isDeleted !== prevDiscussion.isDeleted
    ) {
      const commons = await Promise.all(
        [currDiscussion.commonId, ...currDiscussion.linkedCommonIds].map(
          (commonId) => commonsDb.get(commonId, false)
        )
      );
      promises.push(
        ...commons.map(async (common) => {
          if (!common?.notion) return;
          const canSyncToNotion =
            !currDiscussion.notionByCommon?.[common.id]?.disabled;
          if (!canSyncToNotion) return;
          await runManagerTransaction(async (manager) => {
            const dbConfig: DbOperationConfig = {
              manager,
              type: DbOperationType.TransactionManager,
            };
            await syncDiscussionToNotion(
              { discussion: currDiscussion, common },
              dbConfig
            );
          });
        })
      );
    }

    await Promise.all(promises);
  }
);

async function updateDependentProposal(discussion: Discussion) {
  if (discussion.proposalId) {
    await proposalsDb.update(discussion.proposalId, {
      updatedAt: discussion.updatedAt,
    });
  }
}

async function updateDependentFeedItem(
  feedItem: CommonFeedObject,
  commonId: string,
  prevDiscussion: Discussion,
  currDiscussion: Discussion
) {
  const update: CommonFeedObjectUpdate = {};

  // Check if the circle visibility of the discussion has changed
  if (
    !isEqual(
      currDiscussion.circleVisibilityByCommon?.[commonId],
      feedItem.circleVisibility
    )
  ) {
    update.circleVisibility =
      currDiscussion.circleVisibilityByCommon?.[commonId] || [];
  }

  // Check if the last message has changed
  if (
    prevDiscussion.lastMessage?.toMillis() !==
    currDiscussion.lastMessage?.toMillis()
  ) {
    const lastMessage = await getLastMessage(currDiscussion);
    update["updatedAt"] = currDiscussion.lastMessage;
    update["data.hasImages"] = !!lastMessage?.images?.length;
    update["data.hasFiles"] = !!lastMessage?.files?.length;
    update["data.lastMessage"] = lastMessage
      ? messageToFeedItemMessage(lastMessage)
      : FieldValue.delete();
  }

  if (Object.keys(update).length) {
    await commonFeedDb.updateByObjectId(update, commonId, feedItem.id, false);

    await commonsDb.update(
      {
        lastActivity: update.updatedAt,
      },
      commonId,
      true
    );
  }
}

async function getLastMessage(
  discussion: Discussion
): Promise<DiscussionMessage | undefined> {
  const lastMessage = (
    await discussionMessageCollection
      .where("discussionId", "==", discussion.id)
      .orderBy("createdAt", "desc")
      .limit(1)
      .get()
  ).docs[0]?.data();
  return lastMessage;
}

function messageToFeedItemMessage(
  message: DiscussionMessage
): CommonFeedObject["data"]["lastMessage"] {
  return {
    userName: message.ownerName,
    content: message.text,
    messageId: message.id,
    ...(message.ownerType === DiscussionMessageOwnerType.User ||
    message.ownerType === DiscussionMessageOwnerType.Bot
      ? {
          ownerId: message.ownerId,
          ownerType: message.ownerType,
        }
      : {
          ownerType: message.ownerType,
          ownerId: message.systemMessageData.userId,
        }),
  };
}
