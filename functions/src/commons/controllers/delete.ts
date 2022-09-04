import { responseExecutor } from '../../util';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { string } from 'yup';

export const deleteCommon = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const commonId = await string().required().validate(req.body.commonId);

            logger.notice(`User ${req.user.uid} is trying to delete common with ID: ${commonId}`);

            return await commonsServices.delete(commonId);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common deleted successfully'
        }
    );
};
