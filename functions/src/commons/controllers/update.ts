import { responseExecutor } from '../../util';
import { commonUpdateDataValidationScheme } from '../../shared/schemas/commonUpdate';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';

export const update = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const validated = await commonUpdateDataValidationScheme.validate({
                ...req.body,
                userId: req.user.uid,
            });

            return await commonsServices.update(validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common updated successfully'
        }
    );
};
