import { governanceDb } from "../../../governance/db"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { commonsDb } from "../../db/common"
import { commonFeedDb } from "../../db/commonFeed"


export const createProjectCreatedCommonFeedObject = async (projectId: string) => {
    const projectCommon = await commonsDb.get(projectId, true)

    if (projectCommon.directParent?.commonId && projectCommon.directParent?.circleId) {

        const governance = await governanceDb.get({ commonId: projectCommon.directParent.commonId }, true)

        const circle = findGovCircleWithIndex(governance.circles, projectCommon.directParent.circleId)

        if (circle.circle.type === CIRCLE_TYPES.project) {

            await commonFeedDb.add({
                userId: projectCommon.founderId,
                createdAt: projectCommon.createdAt,
                data: {
                    type: FeedObjectTypes.ProjectCreation,
                    id: projectCommon.id
                },
                circleVisibility: []
            }, projectCommon.directParent.commonId)
        }
    }
}