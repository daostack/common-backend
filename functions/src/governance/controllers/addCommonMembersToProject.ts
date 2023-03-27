import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../util';
import { governanceDb } from '../db';
import { commonsDb } from '../../commons/db/common';
import { array, object, string } from 'yup';
import { findGovCircleWithIndex } from '../../util/helpers/findGovCircleWithIndex';
import { CIRCLE_TYPES } from '../../shared/interfaces/governance/Circles';
import { isCommonMember } from '../../commons/business';
import { CommonError } from '../../util/errors';
import { assignCircleToMemberAction } from '../../proposals/business';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';



export const addCommonMembersToProject = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const { parentCommonId, projectCircleId, userId, commonMembersIds } = await object({
                parentCommonId: string().required(),
                projectCircleId: string().required(),
                userId: string().required(),
                commonMembersIds: array().of(string().required()).min(1).required()
            }).noUnknown().validate({
                ...req.body,
                userId: req.user.uid
            })

            return runWithTransactionManager(async ({ parentCommonId, projectCircleId, userId, commonMembersIds }, manager) => {
                const common = await commonsDb.get(parentCommonId, true, manager);

                const governance = await governanceDb.get({ commonId: common.id }, true, manager)

                const projectCircle = findGovCircleWithIndex(governance.circles, projectCircleId)

                if (projectCircle.circle.type !== CIRCLE_TYPES.project) throw new CommonError("circle is not a project circle", { circleId: projectCircleId })

                const projectSubcommon = await commonsDb.getSubcommonByCircleId(parentCommonId, projectCircleId, true, manager)

                const commonMembersToAddSet = [...new Set([...commonMembersIds])]

                if (projectSubcommon.founderId !== userId)
                    throw new CommonError("not founder of project subcommon, cant add members",
                        { userId, projectSubcommonId: projectSubcommon.id })

                await Promise.all(commonMembersToAddSet.map(async commonMemberId => {
                    await isCommonMember(parentCommonId, commonMemberId, true, manager)
                }))

                await Promise.all(commonMembersToAddSet.map(async commonMemberId => {
                    if (!await isCommonMember(projectSubcommon.id, commonMemberId, false, manager)) {
                        await assignCircleToMemberAction({ commonId: common.id, userId: commonMemberId, circleId: projectCircleId }, manager)
                    }
                }))

                return true
            },  { parentCommonId, projectCircleId, userId, commonMembersIds } )
        },
        {
            req,
            res,
            next,
            successMessage: `Added common members to project`
        }
    );
