import { Discussion, FeedObjectTypes } from "../../../shared/interfaces";
import { commonFeedDb } from "../../db/commonFeed";
import {
  DbOperationConfig,
  createEvent,
  updateOperation,
  whereOperation,
} from "../../../util/db";
import { EVENT_TYPES } from "../../../shared/enums";
import { CommonFeedSubcollection } from "../../db/commonFeed/CommonFeedSubcollection";
import { FieldValue } from "firebase-admin/firestore";
import { FEED_ITEM_CREATE_ACTION } from "./types";

export const createDiscussionCommonFeedObject = async (
  {
    discussion,
    overrideCommonId,
    sourceAction = "create",
  }: {
    discussion: Discussion;
    overrideCommonId?: string;
    sourceAction?: FEED_ITEM_CREATE_ACTION;
  },
  dbConfig?: DbOperationConfig
) => {
  const { ownerId, createdAt, id, circleVisibilityByCommon, images, files } =
    discussion;
  const commonId = overrideCommonId ?? discussion.commonId;
  let feedItem = (
    await whereOperation(
      dbConfig,
      CommonFeedSubcollection(commonId)
        .where("data.id", "==", id)
        .where("data.type", "==", FeedObjectTypes.Discussion)
    )
  ).docs[0]?.data();

  if (feedItem?.isDeleted) {
    await updateOperation(
      dbConfig,
      CommonFeedSubcollection(commonId).doc(feedItem.id),
      {
        isDeleted: false,
        deletedAt: FieldValue.delete(),
      }
    );
    feedItem = { ...feedItem, isDeleted: false, deletedAt: undefined };
    return feedItem;
  }

  if (feedItem) {
    return feedItem;
  }

  feedItem = await commonFeedDb.add(
    {
      userId: ownerId,
      createdAt,
      data: {
        type: FeedObjectTypes.Discussion,
        id,
        discussionId: null,
        hasFiles: !!files?.length,
        hasImages: !!images?.length,
      },
      circleVisibility: circleVisibilityByCommon?.[commonId] || [],
    },
    commonId,
    dbConfig
  );

  await createEvent(
    {
      type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
      userId: ownerId,
      objectIds: [commonId, feedItem?.id || ""],
      data: {
        sourceAction,
      },
    },
    dbConfig
  );

  return feedItem;
};
