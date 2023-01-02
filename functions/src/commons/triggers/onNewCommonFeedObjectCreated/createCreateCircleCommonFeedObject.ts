import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createCreateCircleCommonFeedObject = async (proposalId: string) => {
    const circleCreatedProposal = await proposalsDb.get(proposalId, true)

    await commonFeedDb.add({
        userId: circleCreatedProposal.data.args.proposerId,
        createdAt: circleCreatedProposal.createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id: circleCreatedProposal.id
        },
        circleVisibility: []
    }, circleCreatedProposal.data.args.commonId)
}