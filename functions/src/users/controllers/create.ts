import { responseExecutor } from '../../util/responseExecutor';
import { createUserValidationSchema } from '../../shared/schemas';
import { usersService } from '../services';
import { getAuth } from 'firebase-admin/auth';
import { UnauthorizedError } from '../../util/errors';
import { NextFunction, Request, Response } from 'express';
import { db } from '../../settings';
import { DbOperationType } from '../../util/db';

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
      await responseExecutor(
            async () => {

                  if (!req.headers.authorization || typeof req.headers.authorization !== 'string') {
                        throw new UnauthorizedError();
                  }
                  const userData = await getAuth().verifyIdToken(req.headers.authorization);

                  const validatedUser = await createUserValidationSchema.validate({
                        ...req.body,
                        email: userData.email,
                        uid: userData.uid,
                  });

                  return await db.runTransaction(async (transaction) => {
                        return usersService.create(
                              { ...validatedUser, inboxCounter: 0 },
                              { type: DbOperationType.Transaction, transaction }
                        );
                  });
            }, {
            req,
            res,
            next,
            successMessage: 'The user successfully saved!',
      });
};
