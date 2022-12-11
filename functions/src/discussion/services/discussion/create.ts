
import { discussionDb } from '../../db';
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

    return discussion;
}