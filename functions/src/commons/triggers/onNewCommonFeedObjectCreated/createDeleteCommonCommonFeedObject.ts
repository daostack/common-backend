import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createDeleteCommonCommonFeedObject = async (proposalId: string) => {
    const deleteCommon = await proposalsDb.get(proposalId, true)

    await commonFeedDb.add({
        userId: deleteCommon.data.args.proposerId,
        createdAt: deleteCommon.createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id: deleteCommon.id
        },
        circleVisibility: []
    }, deleteCommon.data.args.commonId)
}