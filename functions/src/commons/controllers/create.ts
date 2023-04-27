import { db, responseExecutor } from '../../util';
import { createCommonDataValidationScheme } from '../../shared/schemas/createCommon';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { DbOperationType } from '../../util/db/operations';

export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            const validatedPayload = await createCommonDataValidationScheme.validate(payload);

            return db.runTransaction(async (transaction) => {
                return commonsServices.create(validatedPayload, { type: DbOperationType.Transaction, transaction })
            })
        },
        {
            req,
            res,
            next,
            successMessage: 'Common created successfully'
        }
    );
};
