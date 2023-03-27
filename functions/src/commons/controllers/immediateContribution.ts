import { responseExecutor, } from '../../util';
import { immediateContributionValidationSchema } from '../../shared/schemas/immediateContribution';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

export const immediateContribution = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const validated = await immediateContributionValidationSchema.validate({
                ...req.body,
                userId: req.user.uid,
            });

            return runWithTransactionManager(commonsServices.immediateContribution, validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'Successful contribution'
        }
    );
};
