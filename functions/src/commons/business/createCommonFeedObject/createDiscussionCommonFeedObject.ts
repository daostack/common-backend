import { Discussion, FeedObjectTypes } from "../../../shared/interfaces";
import { commonFeedDb } from "../../db/commonFeed";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
} from "../../../util/db";
import { EVENT_TYPES } from "../../../shared/enums";

export const createDiscussionCommonFeedObject = async (
  discussion: Discussion,
  overrideCommonId?: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const { ownerId, createdAt, id, circleVisibilityByCommon, images, files } =
    discussion;
  const commonId = overrideCommonId ?? discussion.commonId;
  const feedItem = await commonFeedDb.add(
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
    },
    dbConfig
  );
};
