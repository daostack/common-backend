import { governanceDb } from "../../../governance/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"


export const createAssignCircleCommonFeedObject = async (proposalId: string) => {
    const assignCircleProposal = await proposalsDb.get(proposalId, true) as AssignCircle

    await commonFeedDb.add({
        userId: assignCircleProposal.data.args.proposerId,
        createdAt: assignCircleProposal.createdAt,
        data: {
            type: FeedObjectTypes.Proposal,
            id: assignCircleProposal.id
        },
        circleVisibility: []
    }, assignCircleProposal.data.args.commonId)

    const common = await commonsDb.get(assignCircleProposal.data.args.commonId, true)

    if (common.directParent) {
        try {
            const governance = await governanceDb.get({ commonId: common.directParent.commonId }, true)

            const circle = findGovCircleWithIndex(governance.circles, common.directParent.circleId)

            if (circle.circle.type === CIRCLE_TYPES.project) {
                await commonFeedDb.add({
                    userId: assignCircleProposal.data.args.userId,
                    createdAt: assignCircleProposal.createdAt,
                    data: {
                        type: FeedObjectTypes.JoinProjectInCommon,
                        id: assignCircleProposal.id
                    },
                    circleVisibility: []
                }, assignCircleProposal.data.args.commonId)
            }

        } catch (e) {
            logger.info("couldnt find a parent common, skipping feed object creation", { assignCircleProposal, e })
        }
    }
}