import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createSurveyCommonFeedObject = async (proposalId: string) => {
    const surveyProposal = await proposalsDb.get(proposalId, true)

    await commonFeedDb.add({
        userId: surveyProposal.data.args.proposerId,
        createdAt: surveyProposal.createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id: surveyProposal.id
        },
        circleVisibility: []
    }, surveyProposal.data.args.commonId)
}