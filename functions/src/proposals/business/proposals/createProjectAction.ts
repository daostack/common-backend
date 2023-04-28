import { DbOperationConfig, DbOperationType, TransactionOperationConfig } from "../../../util/db/operations";
import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";
import { commonsDb } from "../../../commons/db/common";
import { createSubcommon } from "../../../commons/services/createSubcommon";
import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES";
import { CIRCLE_TYPES } from "../../../shared/interfaces/governance/Circles";
import { CreateProjectActionArgs } from "../../../shared/schemas/governance/createProject";
import { createEvent } from "../../../util/db/eventDbService";
import { assignCircleToMemberAction } from "./assignCircleToMemberAction";
import { createCircleAction } from "./createCircleAction";



export const createProjectAction = async (args: CreateProjectActionArgs, config: DbOperationConfig) => {
    const { newCircleArgs, subcommonDefinition, commonId, userId } = args;

    await commonsDb.get(commonId, true, config)

    const governance = await governanceDb.get({ commonId }, true, config);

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

    if (config.type !== DbOperationType.Transaction) throw new Error('Method can only be called as part of a transaction');
    const _config = config as unknown as TransactionOperationConfig;
    if (!_config.transaction) throw new Error('Method can only be called as part of a transaction');

    const newProjectCircle = await createCircleAction({ ...newCircleArgsCopy, commonId }, _config);
    await assignCircleToMemberAction({ commonId, userId, circleId: newProjectCircle.id }, _config)
    
    const circleProjectSubcommon = await createSubcommon({
        ...subcommonDefinition,
        commonId,
        userId,
        circleId: newProjectCircle.id
    }, _config)

    await createEvent({
        userId,
        objectId: circleProjectSubcommon.id,
        type: EVENT_TYPES.PROJECT_CREATED,
    }, _config);

    await createCommonFeedObject(EVENT_TYPES.PROJECT_CREATED, circleProjectSubcommon.id, config)

    return { newProjectCircle, circleProjectSubcommon }
}