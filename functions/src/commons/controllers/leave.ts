import { responseExecutor } from '../../util';
import { leaveCommonDataValidationScheme } from '../../shared/schemas/leaveCommon';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

export const leave = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const validated = await leaveCommonDataValidationScheme.validate({ ...req.body, userId: req.user.uid });
            const res = await runWithTransactionManager(commonsServices.leave, validated, req.user.uid);
            return res;
        },
        {
            req,
            res,
            next,
            successMessage: 'You successfully left the common'
        }
    );
};
