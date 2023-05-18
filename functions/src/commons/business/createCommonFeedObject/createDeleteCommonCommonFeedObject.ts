import { discussionDb } from "../../../discussion/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { createEvent } from "../../../util/db/eventDbService"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { commonFeedDb } from "../../db/commonFeed"


export const createDeleteCommonCommonFeedObject = async (proposalId: string) => {
    const { data: { args: { proposerId, commonId, images, files } }, id, createdAt, discussionId } = await proposalsDb.get(proposalId, true)
    const discussion = await discussionDb.getDiscussion(discussionId, true);

    const feedItem = await commonFeedDb.add({
        userId: proposerId,
        createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id,
            discussionId,
            hasFiles: !!files?.length,
            hasImages: !!images?.length
        },
        circleVisibility: discussion.circleVisibility || [],
    }, commonId)

    await createEvent({
        type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
        userId: proposerId,
        objectIds: [commonId, feedItem?.id || '']
    })
}