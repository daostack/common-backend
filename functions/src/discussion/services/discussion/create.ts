import { discussionDb } from "../../db";
import { CreateDiscussionPayload } from "../../../shared/interfaces";
import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";
import { EVENT_TYPES } from "../../../shared/enums";
import { AnyTransactionOperationConfig, createEvent } from "../../../util/db";

export const createDiscussionService = async (
  payload: CreateDiscussionPayload,
  dbConfig: AnyTransactionOperationConfig
) => {
  const discussionPayload = {
    id: payload.id,
    title: payload.title,
    message: payload.message,
    ownerId: payload.ownerId,
    commonId: payload.commonId,
    images: payload.images,
    files: payload.files,
    circleVisibilityByCommon: {
      [payload.commonId]: payload.circleVisibility,
    },
    predefinedType: payload.predefinedType,
    proposalId: null,
    ...(payload.notion && {
      notionByCommon: { [payload.commonId]: payload.notion },
    }),
  };

  const discussion = await discussionDb.addDiscussion(
    discussionPayload,
    dbConfig
  );

  await createEvent(
    {
      userId: discussion.ownerId,
      objectId: discussion.id,
      type: EVENT_TYPES.DISCUSSION_CREATED,
    },
    dbConfig
  );

  if (!discussion?.proposalId) {
    await createCommonFeedObject(
      { type: EVENT_TYPES.DISCUSSION_CREATED, objectId: discussion.id },
      dbConfig
    );
  }

  return discussion;
};
