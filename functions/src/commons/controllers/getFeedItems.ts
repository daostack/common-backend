import { Request, Response, NextFunction } from 'express';
import { Timestamp } from 'firebase-admin/firestore';
import { number, object, string } from 'yup';
import { responseExecutor } from '../../util';
import { ArgumentError } from '../../util/errors';
import { commonsServices } from '../services';

export const getFeedItems = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { commonId, startAfter, limit, userId } = await object({
                commonId: string().uuid().required(),
                startAfter: string().optional(),
                limit: number().optional(),
                userId: string()
            }).validate({
                userId: req.user.uid,
                commonId: req.params?.commonId,
                startAfter: req.query?.startAfter,
                limit: req.query?.limit
            });

            let startAfterTimestamp;

            if (startAfter) {
                try {
                    const date = new Date(startAfter);
                    startAfterTimestamp = Timestamp.fromDate(date)
                } catch (err) {
                    throw new ArgumentError("startAfter")
                }
            }

            return await commonsServices.getFeedItems({ commonId, startAfter: startAfterTimestamp || undefined, limit, userId });
        },
        {
            req,
            res,
            next,
            successMessage: 'Ok'
        }
    );
};
