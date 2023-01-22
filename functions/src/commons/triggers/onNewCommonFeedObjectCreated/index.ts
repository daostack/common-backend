

import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, VPC_CONNECTOR } from '../../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../../shared/interfaces/events/IEvent';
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

export const onNewCommonFeedObjectCreated = functions.runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const { type, objectId } = eventSnap.data() as IEvent;

        if (!objectId) return;

        if (type === EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED) await createRemoveCircleCommonFeedObject(objectId)

        if (type === EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED) await createAssignCircleCommonFeedObject(objectId)

        if (type === EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED) await createCreateCircleCommonFeedObject(objectId)

        if (type === EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED) await createDeleteCommonCommonFeedObject(objectId)

        if (type === EVENT_TYPES.SURVEY_CREATED) await createSurveyCommonFeedObject(objectId)

        if (type === EVENT_TYPES.REQUEST_TO_JOIN_CREATED) await createMemberAdmittanceCommonFeedObject(objectId)

        if (type === EVENT_TYPES.FUNDING_REQUEST_CREATED) await createFundsAllocationCommonFeedObject(objectId)

        if (type === EVENT_TYPES.PROJECT_CREATED) await createProjectCreatedCommonFeedObject(objectId)

        if (type === EVENT_TYPES.PAYMENT_CONFIRMED) await createPayInCommonFeedObject(objectId)

        if (type === EVENT_TYPES.DISCUSSION_CREATED) await createDiscussionCommonFeedObject(objectId)
    });
