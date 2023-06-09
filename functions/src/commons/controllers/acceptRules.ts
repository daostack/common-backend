import { responseExecutor } from '../../util';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { string } from 'yup';
import { isCommonMember } from '../business';

export const acceptRules = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const commonId = await string().uuid().required().validate(req.body?.commonId);

            await isCommonMember(commonId, req.user.uid, true)

            return await commonsServices.acceptRules(req.user.uid, commonId);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common rules accepted successfully'
        }
    );
};
