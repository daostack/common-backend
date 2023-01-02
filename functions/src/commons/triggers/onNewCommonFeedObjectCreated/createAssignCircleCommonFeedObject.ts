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
    const governance = await governanceDb.get({ commonId: assignCircleProposal.data.args.commonId }, true)
    const circle = findGovCircleWithIndex(governance.circles, assignCircleProposal.data.args.circleId)

    try {
        if (circle.circle.type === CIRCLE_TYPES.project) {

            const projectCommon = await
                commonsDb.getSubcommonByCircleId(
                    assignCircleProposal.data.args.commonId,
                    assignCircleProposal.data.args.circleId,
                    true)

            await commonFeedDb.add({
                userId: assignCircleProposal.data.args.userId,
                createdAt: assignCircleProposal.createdAt,
                data: {
                    type: FeedObjectTypes.JoinCommon,
                    id: assignCircleProposal.id
                },
                circleVisibility: []
            }, projectCommon.id)

            await commonFeedDb.add({
                userId: assignCircleProposal.data.args.proposerId,
                createdAt: assignCircleProposal.createdAt,
                data: {
                    type: FeedObjectTypes.JoinProjectInCommon,
                    id: assignCircleProposal.id
                },
                circleVisibility: []
            }, assignCircleProposal.data.args.commonId)

        } else {
            await commonFeedDb.add({
                userId: assignCircleProposal.data.args.proposerId,
                createdAt: assignCircleProposal.createdAt,
                data: {
                    type: FeedObjectTypes.Proposal,
                    id: assignCircleProposal.id
                },
                circleVisibility: []
            }, assignCircleProposal.data.args.commonId)
        }
    } catch (e) {
        logger.error("A project circle without common was found", { assignCircleProposal, e })
    }
}