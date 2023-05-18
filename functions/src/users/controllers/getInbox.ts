import { string, number } from 'yup';
import { responseExecutor } from '../../util/responseExecutor';
import { usersService } from '../services';
import { NextFunction, Request, Response } from 'express';
import { Timestamp } from 'firebase-admin/firestore';
import { ArgumentError } from '../../util/errors/ArgumentError';

export const getInbox = async (req: Request, res: Response, next: NextFunction) => {
      await responseExecutor(
            async () => {
                  const startAfter = await string().optional().validate(req.query?.startAfter);
                  const limit = await number().optional().validate(req.query?.limit);

                  let startAfterTimestamp;

                  if (startAfter) {
                        try {
                              const date = new Date(startAfter);
                              startAfterTimestamp = Timestamp.fromDate(date)
                        } catch (err) {
                              throw new ArgumentError("startAfter")
                        }
                  }

                  const data = await usersService.getInbox(req.user.uid, { startAfter: startAfterTimestamp, limit });

                  return { data, status: 200 };
            }, {
            req,
            res,
            next,
            successMessage: 'Ok',
      });
};
