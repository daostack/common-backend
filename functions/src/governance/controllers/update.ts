import { responseExecutor } from '../../util';
import { governanceService } from '../services';
import { NextFunction, Request, Response } from 'express';
import { string } from 'yup';
import { governanceDb } from '../db';
import {  validatedAnEditGovernance } from '../business/governanceValidationAndFormat';
import { userDb } from '../../users/db';
import { USER_ROLES } from '../../shared/enums/USER_ROLES';
import { CommonError } from '../../util/errors';

export const update = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;
            const { roles } = await userDb.get(userId, true);
            const isAdmin = (roles || []).some(role => role === USER_ROLES.ADMIN);
            if (!isAdmin) throw new CommonError('User without `admin` role tried to update governance', req);

            const commonId = await string().uuid().required().validate(req.body?.id);
            const currentGovernance = await governanceDb.get({ commonId }, true)

            const templateRules = (currentGovernance.unstructuredRules || []);
            const { actions, circles, proposals } = await validatedAnEditGovernance(commonId, req.body?.governance, templateRules);

            return governanceService.update({ actions, circles, proposals }, currentGovernance.id);
        },
        {
            req,
            res,
            next,
            successMessage: 'Actions updated successfully'
        }
    )
};
