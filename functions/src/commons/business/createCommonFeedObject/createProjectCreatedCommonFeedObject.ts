import { TransactionManager } from "../../../util/dbutils/TransactionManager"
import { governanceDb } from "../../../governance/db"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"
import { createEvent } from "../../../util"


export const createProjectCreatedCommonFeedObject = async (projectId: string, manager?: TransactionManager) => {
    const {
        directParent,
        founderId,
        createdAt,
        id
    } = await commonsDb.get(projectId, true, manager)

    if (directParent?.commonId && directParent?.circleId) {

        const governance = await governanceDb.get({ commonId: directParent.commonId }, true, manager)

        const circle = findGovCircleWithIndex(governance.circles, directParent.circleId)

        if (circle.circle.type === CIRCLE_TYPES.project) {

            const feedItem = await commonFeedDb.add({
                userId: founderId,
                createdAt: createdAt,
                data: {
                    type: FeedObjectTypes.ProjectCreation,
                    id: id,
                    discussionId: null
                },
                circleVisibility: []
            }, directParent.commonId, manager)

            await createEvent({
                type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
                userId: founderId,
                objectIds: [id, feedItem?.id || '']
            }, manager)
        }
    }


}