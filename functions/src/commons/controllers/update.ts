import { responseExecutor } from '../../util';
import { commonUpdateDataValidationScheme } from '../../shared/schemas/commonUpdate';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { hasPermission } from '../../users/business';
import { governanceDb } from '../../governance/db';

export const update = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const commonId = req.body.commonId;
            const validatedPayload = await commonUpdateDataValidationScheme.validate({
                ...req.body,
                userId: req.user.uid,
            });

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId }, true)
            const { circles } = await governanceDb.get({ commonId }, true)

            hasPermission({ commonMember, circles, key: ACTIONS.UPDATE_COMMON }, true);

            return await commonsServices.update(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common updated successfully'
        }
    );
};
