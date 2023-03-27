
import { discussionDb } from '../../db';
import { CreateDiscussionPayload } from '../../../shared/interfaces/CreateDiscussionPayload';
import { createCommonFeedObject } from '../../../commons/business/createCommonFeedObject';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


export const createDiscussionService = async (payload: CreateDiscussionPayload, manager?: TransactionManager) => {

    const discussionPayload = {
        title: payload.title,
        message: payload.message,
        ownerId: payload.ownerId,
        commonId: payload.commonId,
        images: payload.images,
        files: payload.files,
        circleVisibility: payload.circleVisibility,
        predefinedType: payload.predefinedType,
        proposalId: null
    }

    const discussion = await discussionDb.addDiscussion(discussionPayload, manager)

    if (!discussion?.proposalId) {
        createEvent({
            userId: discussion.ownerId,
            objectId: discussion.id,
            type: EVENT_TYPES.DISCUSSION_CREATED
        });

        await createCommonFeedObject(EVENT_TYPES.DISCUSSION_CREATED, discussion.id, manager)
    }

    return discussion;
}