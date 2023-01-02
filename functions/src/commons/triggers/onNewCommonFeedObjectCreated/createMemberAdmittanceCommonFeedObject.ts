import { governanceDb } from "../../../governance/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"


export const createMemberAdmittanceCommonFeedObject = async (proposalId: string) => {
    const memberAdmittanceProposal = await proposalsDb.get(proposalId, true)

    await commonFeedDb.add({
        userId: memberAdmittanceProposal.data.args.proposerId,
        createdAt: memberAdmittanceProposal.createdAt,
        data: {
            type: FeedObjectTypes.JoinCommon,
            id: memberAdmittanceProposal.id
        },
        circleVisibility: []
    }, memberAdmittanceProposal.data.args.commonId)

    const common = await commonsDb.get(memberAdmittanceProposal.data.args.commonId, true)

    if (common.directParent) {
        try {
            const governance = await governanceDb.get({ commonId: common.directParent.commonId }, true)

            const circle = findGovCircleWithIndex(governance.circles, common.directParent.circleId)

            if (circle.circle.type === CIRCLE_TYPES.project) {
                await commonFeedDb.add({
                    userId: memberAdmittanceProposal.data.args.proposerId,
                    createdAt: memberAdmittanceProposal.createdAt,
                    data: {
                        type: FeedObjectTypes.JoinProjectInCommon,
                        id: memberAdmittanceProposal.id
                    },
                    circleVisibility: []
                }, memberAdmittanceProposal.data.args.commonId)
            }

        } catch (e) {
            logger.info("couldnt find a parent common, skipping feed object creation", { memberAdmittanceProposal, e })
        }
    }
}