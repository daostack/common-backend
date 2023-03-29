import { responseExecutor } from '../../util/responseExecutor';
import { usersService } from '../services';
import { NextFunction, Request, Response } from 'express';

export const getInbox = async (req: Request, res: Response, next: NextFunction) => {
      await responseExecutor(
            async () => {
                  return await usersService.getInbox(req.user.uid);
            }, {
            req,
            res,
            next,
            successMessage: 'Ok',
      });
};
