import { discussionDb } from "../../../discussion/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createFundsAllocationCommonFeedObject = async (proposalId: string) => {
    const { data: { args: { proposerId, commonId } }, id, createdAt, discussionId } = await proposalsDb.get(proposalId, true)
    const discussion = await discussionDb.getDiscussion(discussionId, true);

    await commonFeedDb.add({
        userId: proposerId,
        createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id,
            discussionId
        },
        circleVisibility: discussion.circleVisibility || [],
    }, commonId)
}