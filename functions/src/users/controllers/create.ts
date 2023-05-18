import { responseExecutor } from '../../util/responseExecutor';
import { createUserValidationSchema } from '../../shared/schemas/createUser';
import { usersService } from '../services';
import { getAuth } from 'firebase-admin/auth';
import { UnauthorizedError } from '../../util/errors';
import { NextFunction, Request, Response } from 'express';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';
import { db } from '../../settings';
import { DbOperationType } from '../../util/db/operations';

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
      await responseExecutor(
            async () => {

                  if (!req.headers.authorization || typeof req.headers.authorization !== 'string') {
                        throw new UnauthorizedError();
                  }

                  const useTest = process.env.NODE_ENV === ENVIRONMENTS.LOCAL && req.body?.test;

                  const userData = useTest ? {
                        uid: JSON.parse(req.headers.authorization).uid,
                        email: JSON.parse(req.headers.authorization).email,
                  } : await getAuth().verifyIdToken(req.headers.authorization);

                  const userId = userData.uid;
                  const email = userData.email || '';

                  if (!userId) throw new UnauthorizedError(req, { userId })

                  const validatedUser = await createUserValidationSchema.validate(req.body);

                  return await db.runTransaction(async (transaction) => {
                        return usersService.create(
                              { ...validatedUser, inboxCounter: 0, email, uid: userId },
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
