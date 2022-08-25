
import { discussionDb } from '../../db';
import { createEvent } from '../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { CreateDiscussionPayload } from '../../../shared/interfaces/CreateDiscussionPayload';


export const createDiscussionService = async (payload: CreateDiscussionPayload) => {

    const discussionPayload = {
        title: payload.title,
        message: payload.message,
        ownerId: payload.ownerId,
        commonId: payload.commonId,
        images: payload.images,
        files: payload.files,
        circleVisibility: payload.circleVisibility,
        proposalId: null
    }

    const discussion = await discussionDb.addDiscussion(discussionPayload)

    await createEvent({
        userId: discussion.ownerId,
        objectId: discussion.id,
        type: EVENT_TYPES.DISCUSSION_CREATED
    });

    return discussion;
}