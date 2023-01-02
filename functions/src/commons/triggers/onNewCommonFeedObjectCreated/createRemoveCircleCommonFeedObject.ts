import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createRemoveCircleCommonFeedObject = async (proposalId: string) => {
    const removeCircleProposal = await proposalsDb.get(proposalId, true)

    await commonFeedDb.add({
        userId: removeCircleProposal.data.args.proposerId,
        createdAt: removeCircleProposal.createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id: removeCircleProposal.id
        },
        circleVisibility: []
    }, removeCircleProposal.data.args.commonId)
}