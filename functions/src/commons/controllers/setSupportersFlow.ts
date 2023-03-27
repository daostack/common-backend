import { responseExecutor } from '../../util';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { CommonError } from '../../util/errors';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

export const setSupportersFlow = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const authCode = '8c73smz'

            if (req.headers.authcode !== authCode) throw new CommonError("Unauthorized")

            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            return runWithTransactionManager((payload, manager) => {
                return commonsServices.setSupportersFlow(payload, manager);
            }, payload) 
        },
        {
            req,
            res,
            next,
            successMessage: 'Supporters flow saved successfully'
        }
    );
};
