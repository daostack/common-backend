import { isCommonMember } from "../../../commons/business";
import { commonsDb } from "../../../commons/db";
import { createSubcommon } from "../../../commons/services/createSubcommon";
import { db } from "../../../settings";
import { CreateProjectActionArgs } from "../../../shared/schemas/governance/createProject";
import { CommonError } from "../../../util/errors";
import { assignCircleToMemberAction } from "./assignCircleToMemberAction";
import { createCircleAction } from "./createCircleAction";



export const createProjectAction = async (args: CreateProjectActionArgs) => {
    const { circleDefinition, commonMembersToAdd, subcommonDefinition, commonId, userId } = args;

    await commonsDb.get(commonId, true)

    if (subcommonDefinition.commonId !== commonId) throw new CommonError("subcommonDefinition.commonId")
    if (subcommonDefinition.userId !== userId) throw new CommonError("subcommonDefinition.userId")
    if (circleDefinition.commonId !== commonId) throw new CommonError("circleDefinition.commonId")

    await Promise.all(commonMembersToAdd.map(async commonMemberId => {
        await isCommonMember(commonId, commonMemberId, true)
    }))

    const newProjectCircle = await db.runTransaction(async transaction => {
        return await createCircleAction(circleDefinition, transaction);
    })

    const commonMembersToAddSet = [...new Set([...commonMembersToAdd, userId])]

    await db.runTransaction(async transaction => {
        await Promise.all(commonMembersToAddSet.map(async commonMemberId => {
            await assignCircleToMemberAction({ commonId, userId: commonMemberId, circleId: newProjectCircle.id }, transaction)
        }))
    })

    const circleProjectSubcommon = await createSubcommon(subcommonDefinition)

    return { newProjectCircle, circleProjectSubcommon }
}