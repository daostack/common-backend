import { responseExecutor, validate } from '../../util';
import { commonUpdateDataValidationScheme } from '../../shared/schemas/commonUpdate';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';

export const update = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            await validate(payload, commonUpdateDataValidationScheme);

            return await commonsServices.update(payload);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common updated successfully'
        }
    );
};
