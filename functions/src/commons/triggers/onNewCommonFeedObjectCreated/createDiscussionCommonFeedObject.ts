import { discussionDb } from "../../../discussion/db"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createDiscussionCommonFeedObject = async (discussionId: string) => {
    const discussion = await discussionDb.getDiscussion(discussionId, true)

    await commonFeedDb.add({
        userId: discussion.ownerId,
        createdAt: discussion.createdAt,
        data: {
            type: FeedObjectTypes.Discussion,
            id: discussion.id
        },
        circleVisibility: discussion.circleVisibility || []
    }, discussion.commonId)
}