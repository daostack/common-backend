import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../util';
import { createCommonDataValidationScheme } from '../../shared/schemas/createCommon';
import { commonsServices } from '../services';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            const validatedPayload = await createCommonDataValidationScheme.validate(payload);

            return runWithTransactionManager(commonsServices.create, validatedPayload, undefined);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common created successfully'
        }
    );
};
