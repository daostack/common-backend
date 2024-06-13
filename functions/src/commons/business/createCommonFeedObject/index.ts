import { discussionDb } from "../../../discussion/db";
import { EVENT_TYPES } from "../../../shared/enums";
import { DbOperationConfig } from "../../../util";
import { createAssignCircleCommonFeedObject } from "./createAssignCircleCommonFeedObject";
import { createCreateCircleCommonFeedObject } from "./createCreateCircleCommonFeedObject";
import { createDeleteCommonCommonFeedObject } from "./createDeleteCommonCommonFeedObject";
import { createDiscussionCommonFeedObject } from "./createDiscussionCommonFeedObject";
import { createFundsAllocationCommonFeedObject } from "./createFundsAllocationCommonFeedObject";
import { createMembershipAdmittanceCommonFeedObject } from "./createMembershipAdmittanceCommonFeedObject";
import { createPayInCommonFeedObject } from "./createPayInCommonFeedObject";
import { createProjectCreatedCommonFeedObject } from "./createProjectCreatedCommonFeedObject";
import { createRemoveCircleCommonFeedObject } from "./createRemoveCircleCommonFeedObject";
import { createSurveyCommonFeedObject } from "./createSurveyCommonFeedObject";

export const createCommonFeedObject = async (
  {
    type,
    objectId,
    sourceAction = "create",
  }: {
    type: EVENT_TYPES;
    objectId: string;
    sourceAction?: "create" | "link" | "move";
  },
  dbConfig?: DbOperationConfig
) => {
  if (!objectId || !type)
    throw {
      error: "Missing args",
      functionName: "createCommonFeedObject",
      args: { type, objectId },
    };

  if (type === EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED)
    return await createRemoveCircleCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED)
    return await createAssignCircleCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED)
    return await createCreateCircleCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED)
    return await createDeleteCommonCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.SURVEY_CREATED)
    return await createSurveyCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.FUNDING_REQUEST_CREATED)
    return await createFundsAllocationCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.PROJECT_CREATED)
    return await createProjectCreatedCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.PAYMENT_CONFIRMED)
    return await createPayInCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.REQUEST_TO_JOIN_CREATED)
    return await createMembershipAdmittanceCommonFeedObject(objectId, dbConfig);

  if (type === EVENT_TYPES.DISCUSSION_CREATED) {
    const discussion = await discussionDb.getDiscussion(
      objectId,
      true,
      dbConfig
    );
    return await createDiscussionCommonFeedObject(
      { discussion, sourceAction },
      dbConfig
    );
  }

  throw {
    error: "Unimplemented type",
    functionName: "createCommonFeedObject",
    args: { type, objectId },
  };
};
