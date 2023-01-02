import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createFundsAllocationCommonFeedObject = async (proposalId: string) => {
    const fundsAllocationProposal = await proposalsDb.get(proposalId, true)

    await commonFeedDb.add({
        userId: fundsAllocationProposal.data.args.proposerId,
        createdAt: fundsAllocationProposal.createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id: fundsAllocationProposal.id
        },
        circleVisibility: []
    }, fundsAllocationProposal.data.args.commonId)
}