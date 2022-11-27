import { commonsDb } from "../../../commons/db";
import { createSubcommon } from "../../../commons/services/createSubcommon";
import { db } from "../../../settings";
import { CreateProjectActionArgs } from "../../../shared/schemas/governance/createProject";
import { assignCircleToMemberAction } from "./assignCircleToMemberAction";
import { createCircleAction } from "./createCircleAction";



export const createProjectAction = async (args: CreateProjectActionArgs) => {
    const { newCircleArgs, subcommonDefinition, commonId, userId } = args;

    await commonsDb.get(commonId, true)

    const newProjectCircle = await db.runTransaction(async transaction => {
        return await createCircleAction({ ...newCircleArgs, commonId }, transaction);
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

    return { newProjectCircle, circleProjectSubcommon }
}