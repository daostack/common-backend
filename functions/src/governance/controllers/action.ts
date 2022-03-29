import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../util';
// import { governanceService } from '../services';

export const action = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            // const { user: { uid: userId } } = req;

            // check if user is common owner

            // check if governance already exists throw if true

            // return await governanceService.actionName();
        },
        {
            req,
            res,
            next,
            successMessage: `Action was made`
        }
    );
