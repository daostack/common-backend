import { Request, Response, NextFunction } from 'express';
import { Timestamp } from 'firebase-admin/firestore';
import { date, number, object, string } from 'yup';
import { responseExecutor } from '../../util';
import { commonsServices } from '../services';

export const getFeedItems = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { commonId, startAfter, limit } = await object({
                commonId: string().uuid().required(),
                startAfter: date().optional(),
                limit: number().optional()
            }).validate({
                userId: req.user.uid,
                commonId: req.params?.commonId,
                startAfter: req.query?.startAfter,
                limit: req.query?.limit
            });

            return await commonsServices.getFeedItems({ commonId, startAfter: startAfter ? Timestamp.fromDate(startAfter) : undefined, limit });
        },
        {
            req,
            res,
            next,
            successMessage: 'Ok'
        }
    );
};
