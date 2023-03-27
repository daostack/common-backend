import { TransactionManager } from "../../../util/dbutils/TransactionManager"
import { discussionDb } from "../../../discussion/db"
import { governanceDb } from "../../../governance/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"
import { createEvent } from "../../../util"


export const createMemberAdmittanceCommonFeedObject = async (proposalId: string, manager?: TransactionManager) => {
    const { data: { args: { proposerId, commonId } }, id, createdAt, discussionId } = await proposalsDb.get(proposalId, true, manager)
    const discussion = await discussionDb.getDiscussion(discussionId, true, manager);

    const feedItem = await commonFeedDb.add({
        userId: proposerId,
        createdAt,
        data: {
            type: FeedObjectTypes.JoinCommon,
            id,
            discussionId
        },
        circleVisibility: discussion.circleVisibility || [],
    }, commonId, manager)

    await createEvent({
        type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
        userId: proposerId,
        objectIds: [commonId, feedItem?.id || '']
    }, manager)

    const common = await commonsDb.get(commonId, true, manager)

    if (common.directParent) {
        try {
            const governance = await governanceDb.get({ commonId: common.directParent.commonId }, true, manager)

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
                }, commonId, manager)
            }

        } catch (e) {
            logger.info("couldnt find a parent common, skipping feed object creation", { proposalId, e })
        }
    }
}