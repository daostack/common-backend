import { TransactionManager } from "../../../util/dbutils/TransactionManager"
import { discussionDb } from "../../../discussion/db"
import { governanceDb } from "../../../governance/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"
import { createEvent } from "../../../util"


export const createAssignCircleCommonFeedObject = async (proposalId: string, manager?: TransactionManager) => {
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
    } = await proposalsDb.get(proposalId, true, manager) as AssignCircle
    const governance = await governanceDb.get({ commonId }, true, manager)
    const discussion = await discussionDb.getDiscussion(discussionId, true, manager);
    const circle = findGovCircleWithIndex(governance.circles, circleId)

    try {
        if (circle.circle.type === CIRCLE_TYPES.project) {

            const projectCommon = await
                commonsDb.getSubcommonByCircleId(
                    commonId,
                    circleId,
                    true,
                    manager)

            const joinCommonFeedItem = await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.JoinCommon,
                    id,
                    discussionId
                },
                circleVisibility: []
            }, projectCommon.id, manager)

            await createEvent({
                type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
                userId: proposerId,
                objectIds: [commonId, joinCommonFeedItem?.id || '']
            }, manager)

            await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.JoinProjectInCommon,
                    id,
                    discussionId
                },
                circleVisibility: discussion.circleVisibility || [],
            }, commonId, manager)

        } else {
            const joinCommonFeedItem = await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.Proposal,
                    id,
                    discussionId
                },
                circleVisibility: discussion.circleVisibility || [],
            }, commonId, manager)

            await createEvent({
                type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
                userId: proposerId,
                objectIds: [commonId, joinCommonFeedItem?.id || '']
            }, manager)
        }
    } catch (e) {
        logger.error("A project circle without common was found", { proposalId, e })
    }
}