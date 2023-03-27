import { TransactionManager } from "../../../util/dbutils/TransactionManager"
import { discussionDb } from "../../../discussion/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"
import { createEvent } from "../../../util"


export const createRemoveCircleCommonFeedObject = async (proposalId: string, manager?: TransactionManager) => {
    const { data: { args: { proposerId, commonId } }, id, createdAt, discussionId } = await proposalsDb.get(proposalId, true, manager)
    const discussion = await discussionDb.getDiscussion(discussionId, true, manager);

    const feedItem = await commonFeedDb.add({
        userId: proposerId,
        createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id,
            discussionId
        },
        circleVisibility: discussion.circleVisibility || [],
    }, commonId, manager)

    await createEvent({
        type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
        userId: proposerId,
        objectIds: [commonId, feedItem?.id || '']
    }, manager)
}