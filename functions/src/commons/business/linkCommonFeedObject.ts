import { FieldValue } from "firebase-admin/firestore";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import {
  ArgumentError,
  CommonError,
  DbOperationConfig,
  createEvent,
  updateOperation,
} from "../../util";
import { EVENT_TYPES } from "../../shared/enums";
import { CommonFeedObject, FeedObjectTypes } from "../../shared/interfaces";
import { createDiscussionCommonFeedObject } from "./createCommonFeedObject/createDiscussionCommonFeedObject";
import { discussionDb } from "../../discussion/db";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";

export async function linkDiscussionFeedObject(
  args: {
    feedObject: CommonFeedObject;
    targetCommonId: string;
    sourceCommonId: string;
    userId: string;
  },
  dbConfig: DbOperationConfig
) {
  const { feedObject, targetCommonId, sourceCommonId, userId } = args;
  if (feedObject.data.type !== FeedObjectTypes.Discussion) {
    throw new ArgumentError("feedObject.data.type", feedObject.data.type);
  }

  const discussionId = feedObject.data.id;
  const discussion = await discussionDb.getDiscussion(discussionId, true);

  if (discussion.linkedCommonIds.includes(targetCommonId)) {
    throw new CommonError("Already linked");
  }

  await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
    linkedCommonIds: FieldValue.arrayUnion(targetCommonId),
  });

  const linkedFeedObject = await createDiscussionCommonFeedObject(
    { discussion, overrideCommonId: targetCommonId, sourceAction: "link" },
    dbConfig
  );

  await updateOperation(
    dbConfig,
    CommonFeedSubcollection(targetCommonId).doc(linkedFeedObject.id),
    {
      "data.lastMessage": feedObject.data.lastMessage,
    }
  );

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_LINKED,
      objectIds: [
        sourceCommonId,
        feedObject.id,
        targetCommonId,
        linkedFeedObject.id,
      ],
      userId,
    },
    dbConfig
  );
}
