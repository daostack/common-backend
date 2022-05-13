import {
    responseExecutor,
    validate,
} from '../../util';
import { createCommonDataValidationScheme } from '../../shared/schemas/createCommon';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';

export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            await validate(payload, createCommonDataValidationScheme);

            return await commonsServices.create(payload);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common created successfully'
        }
    );
};
