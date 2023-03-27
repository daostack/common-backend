

import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createAssignCircleCommonFeedObject } from './createAssignCircleCommonFeedObject';
import { createCreateCircleCommonFeedObject } from './createCreateCircleCommonFeedObject';
import { createDeleteCommonCommonFeedObject } from './createDeleteCommonCommonFeedObject';
import { createDiscussionCommonFeedObject } from './createDiscussionCommonFeedObject';
import { createFundsAllocationCommonFeedObject } from './createFundsAllocationCommonFeedObject';
import { createMemberAdmittanceCommonFeedObject } from './createMemberAdmittanceCommonFeedObject';
import { createPayInCommonFeedObject } from './createPayInCommonFeedObject';
import { createProjectCreatedCommonFeedObject } from './createProjectCreatedCommonFeedObject';
import { createRemoveCircleCommonFeedObject } from './createRemoveCircleCommonFeedObject';
import { createSurveyCommonFeedObject } from './createSurveyCommonFeedObject';

export const createCommonFeedObject = async (type: EVENT_TYPES, objectId: string, manager?: TransactionManager) => {

    if (!objectId || !type) throw { error: "Missing args", functionName: "createCommonFeedObject", args: { type, objectId } };

    if (type === EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED) return await createRemoveCircleCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED) return await createAssignCircleCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED) return await createCreateCircleCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED) return await createDeleteCommonCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.SURVEY_CREATED) return await createSurveyCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.REQUEST_TO_JOIN_CREATED) return await createMemberAdmittanceCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.FUNDING_REQUEST_CREATED) return await createFundsAllocationCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.PROJECT_CREATED) return await createProjectCreatedCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.PAYMENT_CONFIRMED) return await createPayInCommonFeedObject(objectId, manager)

    if (type === EVENT_TYPES.DISCUSSION_CREATED) return await createDiscussionCommonFeedObject(objectId, manager)

    throw { error: "Unimplemented type", functionName: "createCommonFeedObject", args: { type, objectId } }
}
