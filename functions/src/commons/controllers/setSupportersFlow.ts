import { responseExecutor } from '../../util';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';

export const setSupportersFlow = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            return await commonsServices.setSupportersFlow(payload);
        },
        {
            req,
            res,
            next,
            successMessage: 'Supporters flow saved successfully'
        }
    );
};
