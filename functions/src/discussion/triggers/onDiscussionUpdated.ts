import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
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

/**
 * This function is triggered when a discussion is updated.
 * It updates the dependent documents in an idempotent way.
 */
export const onDiscussionUpdated = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Discussion}/{id}`)
  .onUpdate(async (update) => {
    const currDiscussion = update.after.data() as Discussion;
    const prevDiscussion = update.before.data() as Discussion;

    const promises: Promise<any>[] = [updateDependentProposal(currDiscussion)];

    const feedItem = await commonFeedDb.get(
      {
        id: currDiscussion.proposalId || currDiscussion.id,
        commonId: currDiscussion.commonId,
      },
      false
    );

    if (feedItem) {
      promises.push(
        updateDependentFeedItem(feedItem, prevDiscussion, currDiscussion)
      );
    }

    await Promise.all(promises);
  });

async function updateDependentProposal(discussion: Discussion) {
  if (discussion.proposalId) {
    await proposalsDb.update(discussion.proposalId, {
      updatedAt: discussion.updatedAt,
    });
  }
}

async function updateDependentFeedItem(
  feedItem: CommonFeedObject,
  prevDiscussion: Discussion,
  currDiscussion: Discussion
) {
  const update: CommonFeedObjectUpdate = {};

  // Check if the circle visibility of the discussion has changed
  if (
    !isEqual(
      currDiscussion.circleVisibilityByCommon?.[currDiscussion.commonId],
      feedItem.circleVisibility
    )
  ) {
    update.circleVisibility =
      currDiscussion.circleVisibilityByCommon?.[currDiscussion.commonId] || [];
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
    await commonFeedDb.update(
      update,
      feedItem.data.id,
      currDiscussion.commonId,
      false
    );

    await commonsDb.update(
      {
        lastActivity: update.updatedAt,
      },
      currDiscussion.commonId,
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
    ...(message.ownerType === DiscussionMessageOwnerType.User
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
