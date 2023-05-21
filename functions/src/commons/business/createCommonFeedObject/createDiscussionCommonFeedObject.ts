import { discussionDb } from "../../../discussion/db"
import { FeedObjectTypes } from "../../../shared/interfaces"
import { commonFeedDb } from "../../db/commonFeed"
import { createEvent } from "../../../util/db"
import { EVENT_TYPES } from "../../../shared/enums"

export const createDiscussionCommonFeedObject = async (discussionId: string) => {
    const {
        ownerId,
        createdAt,
        id,
        commonId,
        circleVisibility,
        images,
        files
    } = await discussionDb.getDiscussion(discussionId, true)

    const feedItem = await commonFeedDb.add({
        userId: ownerId,
        createdAt,
        data: {
            type: FeedObjectTypes.Discussion,
            id,
            discussionId: null,
            hasFiles: !!files?.length,
            hasImages: !!images?.length
        },
        circleVisibility: circleVisibility || []
    }, commonId)

    await createEvent({
        type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
        userId: ownerId,
        objectIds: [commonId, feedItem?.id || '']
    })
}