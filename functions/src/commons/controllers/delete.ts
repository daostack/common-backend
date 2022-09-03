import { responseExecutor } from '../../util';
import { commonsServices } from '../services';
import { ArgumentError } from '../../util/errors';
import { NextFunction, Request, Response } from 'express';

export const deleteCommon = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { commonId } = req.query;

            if (!commonId) {
                logger.error('Missing commonId query parameter: ', { commonId });
                throw new ArgumentError('commonId', commonId);
            }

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
