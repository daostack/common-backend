import { discussionDb } from "../../../discussion/db"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createDiscussionCommonFeedObject = async (discussionId: string) => {
    const {
        ownerId,
        createdAt,
        id,
        commonId,
        circleVisibility
    } = await discussionDb.getDiscussion(discussionId, true)

    await commonFeedDb.add({
        userId: ownerId,
        createdAt,
        data: {
            type: FeedObjectTypes.Discussion,
            id,
            discussionId: null
        },
        circleVisibility: circleVisibility || []
    }, commonId)
}