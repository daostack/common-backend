import { governanceDb } from "../../../governance/db"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"


export const createProjectCreatedCommonFeedObject = async (projectId: string) => {
    const {
        directParent,
        founderId,
        createdAt,
        id
    } = await commonsDb.get(projectId, true)

    if (directParent?.commonId && directParent?.circleId) {

        const governance = await governanceDb.get({ commonId: directParent.commonId }, true)

        const circle = findGovCircleWithIndex(governance.circles, directParent.circleId)

        if (circle.circle.type === CIRCLE_TYPES.project) {

            await commonFeedDb.add({
                userId: founderId,
                createdAt: createdAt,
                data: {
                    type: FeedObjectTypes.ProjectCreation,
                    id: id,
                    discussionId: null
                },
                circleVisibility: []
            }, directParent.commonId)
        }
    }
}