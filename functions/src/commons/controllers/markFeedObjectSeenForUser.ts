import { Request, Response, NextFunction } from 'express';
import { markFeedObjectSeenForUser as markFeedObjectSeenForUserSchema } from '../../shared/schemas/markFeedObjectSeenForUser'
import { responseExecutor } from '../../util';
import { commonsServices } from '../services';

export const markFeedObjectSeenForUser = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            const validatedPayload = await markFeedObjectSeenForUserSchema.validate(payload);

            return await commonsServices.markFeedObjectSeenForUser(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: 'Seen marked'
        }
    );
};
