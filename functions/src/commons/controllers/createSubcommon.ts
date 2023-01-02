import { responseExecutor } from '../../util';
import { createSubCommon } from '../../shared/schemas/createSubCommon';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { commonsDb } from '../db/common';
import { CommonsCollection } from '../db/common/CommonsCollection';
import { genericWhere } from '../../util/db/genericWhere';
import { Common } from '../../shared/interfaces/commons/Common';
import { CommonError } from '../../util/errors';
import { governanceDb } from '../../governance/db';
import { validateGov } from '../business/validateGov';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { hasPermission } from '../../users/business';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';

export const createSubcommon = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            const validatedPayload = await createSubCommon.validate(payload);

            const { circleId, commonId, userId } = validatedPayload;

            const { governanceId } = validateGov(await commonsDb.get(commonId, true), true)

            const governance = await governanceDb.get({ governanceId }, true)

            const commonMember = await CommonMembersSubcollectionDb.get({ commonId, userId }, true)

            hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.CREATE_SUBCOMMON }, true)

            if (!Object.values(governance.circles).find(circle => circle.id === circleId))
                throw new CommonError('Circle doesnt exist', { circleId, commonId })

            const existingCommon = await genericWhere<Common>(
                CommonsCollection,
                {
                    directParent: { circleId, commonId }
                }
            )

            if (existingCommon.length) throw new CommonError('Subcommon already exists', { circleId, existingCommonId: existingCommon[0].id })

            return await commonsServices.createSubcommon(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: 'SubCommon created successfully'
        }
    );
};
