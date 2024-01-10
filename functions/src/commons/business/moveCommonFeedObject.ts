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
import { commonFeedDb } from "../db/commonFeed";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";

export async function moveDiscussionFeedObject(
  args: {
    feedObject: CommonFeedObject;
    sourceCommonId: string;
    targetCommonId: string;
    userId: string;
    circleVisibility: string[];
  },
  dbConfig: DbOperationConfig
) {
  const {
    feedObject,
    targetCommonId,
    sourceCommonId,
    userId,
    circleVisibility,
  } = args;
  if (feedObject.data.type !== FeedObjectTypes.Discussion) {
    throw new ArgumentError("feedObject.data.type", feedObject.data.type);
  }

  const discussionId = feedObject.data.id;
  const discussion = await discussionDb.getDiscussion(discussionId, true);
  if (discussion.linkedCommonIds.includes(targetCommonId)) {
    throw new CommonError(
      "The discussion is already linked to the target common"
    );
  }

  const newCircleVisibilityByCommon = {
    ...discussion.circleVisibilityByCommon,
    [targetCommonId]: circleVisibility,
  };
  delete newCircleVisibilityByCommon[sourceCommonId];

  const newNotionByCommon = {
    ...discussion.notionByCommon,
  } as unknown as Record<string, FieldValue>;
  delete newNotionByCommon[sourceCommonId];

  await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
    circleVisibilityByCommon: newCircleVisibilityByCommon,
    notionByCommon: newNotionByCommon,
  });

  const _newFeedItem = await createDiscussionCommonFeedObject(
    { discussion, overrideCommonId: targetCommonId, sourceAction: "move" },
    dbConfig
  );

  await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
    commonId: targetCommonId,
  });

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_MOVED,
      objectId: discussionId,
      userId,
    },
    dbConfig
  );

  await commonFeedDb.deleteDocument(
    CommonFeedSubcollection(sourceCommonId).doc(feedObject.id),
    dbConfig
  );

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
      objectIds: [sourceCommonId, feedObject.id],
      userId,
    },
    dbConfig
  );
}
