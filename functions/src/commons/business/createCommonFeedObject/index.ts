import { discussionDb } from "../../../discussion/db";
import { EVENT_TYPES } from "../../../shared/enums";
import { createAssignCircleCommonFeedObject } from "./createAssignCircleCommonFeedObject";
import { createCreateCircleCommonFeedObject } from "./createCreateCircleCommonFeedObject";
import { createDeleteCommonCommonFeedObject } from "./createDeleteCommonCommonFeedObject";
import { createDiscussionCommonFeedObject } from "./createDiscussionCommonFeedObject";
import { createFundsAllocationCommonFeedObject } from "./createFundsAllocationCommonFeedObject";
import { createPayInCommonFeedObject } from "./createPayInCommonFeedObject";
import { createProjectCreatedCommonFeedObject } from "./createProjectCreatedCommonFeedObject";
import { createRemoveCircleCommonFeedObject } from "./createRemoveCircleCommonFeedObject";
import { createSurveyCommonFeedObject } from "./createSurveyCommonFeedObject";

export const createCommonFeedObject = async (
  type: EVENT_TYPES,
  objectId: string
) => {
  if (!objectId || !type)
    throw {
      error: "Missing args",
      functionName: "createCommonFeedObject",
      args: { type, objectId },
    };

  if (type === EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED)
    return await createRemoveCircleCommonFeedObject(objectId);

  if (type === EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED)
    return await createAssignCircleCommonFeedObject(objectId);

  if (type === EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED)
    return await createCreateCircleCommonFeedObject(objectId);

  if (type === EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED)
    return await createDeleteCommonCommonFeedObject(objectId);

  if (type === EVENT_TYPES.SURVEY_CREATED)
    return await createSurveyCommonFeedObject(objectId);

  if (type === EVENT_TYPES.FUNDING_REQUEST_CREATED)
    return await createFundsAllocationCommonFeedObject(objectId);

  if (type === EVENT_TYPES.PROJECT_CREATED)
    return await createProjectCreatedCommonFeedObject(objectId);

  if (type === EVENT_TYPES.PAYMENT_CONFIRMED)
    return await createPayInCommonFeedObject(objectId);

  if (type === EVENT_TYPES.DISCUSSION_CREATED) {
    const discussion = await discussionDb.getDiscussion(objectId, true);
    return await createDiscussionCommonFeedObject(discussion);
  }

  throw {
    error: "Unimplemented type",
    functionName: "createCommonFeedObject",
    args: { type, objectId },
  };
};
