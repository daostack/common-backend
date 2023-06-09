import { Request, Response, NextFunction } from 'express';
import { object, string } from 'yup';
import { responseExecutor } from '../../util';
import { commonsServices } from '../services';

export const getPinnedFeedItems = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { commonId } = await object({
                commonId: string().uuid().required(),
            }).validate({
                commonId: req.params?.commonId,
            });


            return await commonsServices.getPinnedFeedItems({ commonId });
        },
        {
            req,
            res,
            next,
            successMessage: 'Ok'
        }
    );
};
