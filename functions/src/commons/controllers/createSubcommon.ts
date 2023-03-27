import { responseExecutor } from '../../util';
import { createSubCommon } from '../../shared/schemas/createSubCommon';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { commonsDb } from '../db/common';
import { CommonError } from '../../util/errors';
import { governanceDb } from '../../governance/db';
import { validateGov } from '../business/validateGov';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { hasPermission } from '../../users/business';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

export const createSubcommon = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            return runWithTransactionManager(async (payload, manager) => {
                const validatedPayload = await createSubCommon.validate(payload);

                const { circleId, commonId, userId } = validatedPayload;

                const { governanceId } = validateGov(await commonsDb.get(commonId, true, manager), true)

                const governance = await governanceDb.get({ governanceId }, true, manager)

                const commonMember = await CommonMembersSubcollectionDb.get({ commonId, userId }, true, manager)

                hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.CREATE_SUBCOMMON }, true)

                if (!Object.values(governance.circles).find(circle => circle.id === circleId))
                    throw new CommonError('Circle doesnt exist', { circleId, commonId })

                const existingCommon = await commonsDb.getSubcommonByCircleId(commonId, circleId, false, manager);
                if (existingCommon) throw new CommonError('Subcommon already exists', { circleId, existingCommonId: existingCommon.id })

                return commonsServices.createSubcommon(validatedPayload, manager);

            }, payload, req.user.uid)

            
        },
        {
            req,
            res,
            next,
            successMessage: 'SubCommon created successfully'
        }
    );
};
