import { discussionDb } from "../../../discussion/db"
import { governanceDb } from "../../../governance/db"
import { proposalsDb } from "../../../proposals/db/proposals"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { createEvent } from "../../../util/db/eventDbService"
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
                circleId,
                images,
                files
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

            const joinCommonFeedItem = await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.JoinCommon,
                    id,
                    discussionId,
                    hasFiles: !!files?.length,
                    hasImages: !!images?.length
                },
                circleVisibility: []
            }, projectCommon.id)

            await createEvent({
                type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
                userId: proposerId,
                objectIds: [commonId, joinCommonFeedItem?.id || '']
            })

            await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.JoinProjectInCommon,
                    id,
                    discussionId,
                    hasFiles: !!files?.length,
                    hasImages: !!images?.length
                },
                circleVisibility: discussion.circleVisibility || [],
            }, commonId)

        } else {
            const joinCommonFeedItem = await commonFeedDb.add({
                userId: proposerId,
                createdAt,
                data: {
                    type: FeedObjectTypes.Proposal,
                    id,
                    discussionId,
                    hasFiles: !!files?.length,
                    hasImages: !!images?.length
                },
                circleVisibility: discussion.circleVisibility || [],
            }, commonId)

            await createEvent({
                type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
                userId: proposerId,
                objectIds: [commonId, joinCommonFeedItem?.id || '']
            })
        }
    } catch (e) {
        logger.error("A project circle without common was found", { proposalId, e })
    }
}