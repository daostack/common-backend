import { discussionDb } from "../../../discussion/db"
import { governanceDb } from "../../../governance/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"


export const createAssignCircleCommonFeedObject = async (proposalId: string) => {
    const {
        data:
        {
            args: {
                proposerId,
                commonId,
                circleId
            }
        },
        id,
        createdAt,
        discussionId
    } = await proposalsDb.get(proposalId, true) as AssignCircle
    const governance = await governanceDb.get({ commonId }, true)
    const discussion = await discussionDb.getDiscussion(discussionId, true);
    const circle = findGovCircleWithIndex(governance.circles, circleId)

    try {
        if (circle.circle.type === CIRCLE_TYPES.project) {

            const projectCommon = await
                commonsDb.getSubcommonByCircleId(
                    commonId,
                    circleId,
                    true)

            await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.JoinCommon,
                    id,
                    discussionId
                },
                circleVisibility: []
            }, projectCommon.id)

            await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.JoinProjectInCommon,
                    id,
                    discussionId
                },
                circleVisibility: discussion.circleVisibility || [],
            }, commonId)

        } else {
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
    } catch (e) {
        logger.error("A project circle without common was found", { proposalId, e })
    }
}