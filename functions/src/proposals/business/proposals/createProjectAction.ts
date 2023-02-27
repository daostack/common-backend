import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";
import { commonsDb } from "../../../commons/db/common";
import { createSubcommon } from "../../../commons/services/createSubcommon";
import { governanceDb } from "../../../governance/db";
import { db } from "../../../settings";
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES";
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles";
import { CreateProjectActionArgs } from "../../../shared/schemas/governance/createProject";
import { createEvent } from "../../../util/dbutils/eventDbService";
import { assignCircleToMemberAction } from "./assignCircleToMemberAction";
import { createCircleAction } from "./createCircleAction";



export const createProjectAction = async (args: CreateProjectActionArgs) => {
    const { newCircleArgs, subcommonDefinition, commonId, userId } = args;

    await commonsDb.get(commonId, true)

    const governance = await governanceDb.get({ commonId }, true);

    let lowestHierarchyTier: number;

    Object.values(governance.circles).find(circle => {
        if (circle.hierarchy === null) return false
        if (isNaN(lowestHierarchyTier)) lowestHierarchyTier = circle.hierarchy?.tier
        else {
            if (circle.hierarchy?.tier < lowestHierarchyTier) lowestHierarchyTier = circle.hierarchy?.tier
        }
    })

    const newCircleArgsCopy = JSON.parse(JSON.stringify({ ...newCircleArgs, type: CIRCLE_TYPES.project })) as CreateProjectActionArgs['newCircleArgs']

    Object.values(governance.circles).forEach(circle => {
        if (circle.hierarchy === null) return
        else {
            if (circle.hierarchy.tier === lowestHierarchyTier) {
                newCircleArgsCopy.existingCircleChanges.push({
                    id: circle.id,
                    allowedAssignProposal: true,
                    allowedRemoveProposal: false,
                    assignProposalWeights: false,
                    removeProposalWeights: false
                })
            }
        }
    })

    newCircleArgsCopy.circleDefinition.type = CIRCLE_TYPES.project;

    const newProjectCircle = await db.runTransaction(async transaction => {
        return await createCircleAction({ ...newCircleArgsCopy, commonId }, transaction);
    })

    await db.runTransaction(async transaction => {
        await assignCircleToMemberAction({ commonId, userId, circleId: newProjectCircle.id }, transaction)
    })

    const circleProjectSubcommon = await createSubcommon({
        ...subcommonDefinition,
        commonId,
        userId,
        circleId: newProjectCircle.id
    })

    await createEvent({
        userId,
        objectId: circleProjectSubcommon.id,
        type: EVENT_TYPES.PROJECT_CREATED,
    });

    await createCommonFeedObject(EVENT_TYPES.PROJECT_CREATED, circleProjectSubcommon.id)

    return { newProjectCircle, circleProjectSubcommon }
}