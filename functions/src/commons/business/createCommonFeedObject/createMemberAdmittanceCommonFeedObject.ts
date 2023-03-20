import { discussionDb } from "../../../discussion/db"
import { governanceDb } from "../../../governance/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"


export const createMemberAdmittanceCommonFeedObject = async (proposalId: string) => {
    const { data: { args: { proposerId, commonId } }, id, createdAt, discussionId } = await proposalsDb.get(proposalId, true)
    const discussion = await discussionDb.getDiscussion(discussionId, true);

    await commonFeedDb.add({
        userId: proposerId,
        createdAt,
        data: {
            type: FeedObjectTypes.JoinCommon,
            id,
            discussionId
        },
        circleVisibility: discussion.circleVisibility || [],
    }, commonId)

    const common = await commonsDb.get(commonId, true)

    if (common.directParent) {
        try {
            const governance = await governanceDb.get({ commonId: common.directParent.commonId }, true)

            const circle = findGovCircleWithIndex(governance.circles, common.directParent.circleId)

            if (circle.circle.type === CIRCLE_TYPES.project) {
                await commonFeedDb.add({
                    userId: proposerId,
                    createdAt,
                    data: {
                        type: FeedObjectTypes.JoinProjectInCommon,
                        id,
                        discussionId
                    },
                    circleVisibility: []
                }, commonId)
            }

        } catch (e) {
            logger.info("couldnt find a parent common, skipping feed object creation", { proposalId, e })
        }
    }
}