import { isCommonMember } from "../../../commons/business";
import { commonsDb } from "../../../commons/db";
import { createSubcommon } from "../../../commons/services/createSubcommon";
import { db } from "../../../settings";
import { CreateProjectActionArgs } from "../../../shared/schemas/governance/createProject";
import { assignCircleToMemberAction } from "./assignCircleToMemberAction";
import { createCircleAction } from "./createCircleAction";



export const createProjectAction = async (args: CreateProjectActionArgs) => {
    const { newCircleArgs, commonMembersToAdd, subcommonDefinition, commonId, userId } = args;

    await commonsDb.get(commonId, true)

    await Promise.all(commonMembersToAdd.map(async commonMemberId => {
        await isCommonMember(commonId, commonMemberId, true)
    }))

    const newProjectCircle = await db.runTransaction(async transaction => {
        return await createCircleAction({ ...newCircleArgs, commonId }, transaction);
    })

    const commonMembersToAddSet = [...new Set([...commonMembersToAdd, userId])]

    await db.runTransaction(async transaction => {
        await Promise.all(commonMembersToAddSet.map(async commonMemberId => {
            await assignCircleToMemberAction({ commonId, userId: commonMemberId, circleId: newProjectCircle.id }, transaction)
        }))
    })

    const circleProjectSubcommon = await createSubcommon({
        ...subcommonDefinition,
        commonId,
        userId,
        circleId: newProjectCircle.id
    })

    return { newProjectCircle, circleProjectSubcommon }
}