import { responseExecutor } from '../../util/responseExecutor';
import { usersService } from '../services';
import { NextFunction, Request, Response } from 'express';

export const getInbox = async (req: Request, res: Response, next: NextFunction) => {
      await responseExecutor(
            async () => {
                  const data = await usersService.getInbox(req.user.uid);
                  return { data, itemsCount: data.inboxWithMetadata.length, status: 200 };
            }, {
            req,
            res,
            next,
            successMessage: 'Ok',
      });
};
