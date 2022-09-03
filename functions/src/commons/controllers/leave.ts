import { responseExecutor } from '../../util';
import { leaveCommonDataValidationScheme } from '../../shared/schemas/leaveCommon';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';

export const leave = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const validated = await leaveCommonDataValidationScheme.validate({ ...req.body, userId: req.user.uid });

            return await commonsServices.leave(validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'You successfully left the common'
        }
    );
};
