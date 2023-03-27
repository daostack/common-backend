import { TransactionManager } from "../../../util/dbutils/TransactionManager"
import { discussionDb } from "../../../discussion/db"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"
import { createEvent } from "../../../util"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"

export const createDiscussionCommonFeedObject = async (discussionId: string, manager?: TransactionManager) => {
    const {
        ownerId,
        createdAt,
        id,
        commonId,
        circleVisibility
    } = await discussionDb.getDiscussion(discussionId, true, manager)

    const feedItem = await commonFeedDb.add({
        userId: ownerId,
        createdAt,
        data: {
            type: FeedObjectTypes.Discussion,
            id,
            discussionId: null
        },
        circleVisibility: circleVisibility || []
    }, commonId, manager)

    await createEvent({
        type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
        userId: ownerId,
        objectIds: [commonId, feedItem?.id || '']
    }, manager)
}