import { responseExecutor } from '../../util/responseExecutor';
import { createUserValidationSchema } from '../../shared/schemas/createUser';
import { usersService } from '../services';
import { getAuth } from 'firebase-admin/auth';
import { CommonError, UnauthorizedError } from '../../util/errors';
import { userDb } from '../db';
import { NextFunction, Request, Response } from 'express';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';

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

                  if (await userDb.get(userId, false)) throw new CommonError("user already exists", { userId })

                  const validatedUser = await createUserValidationSchema.validate(req.body);

                  return await usersService.create({ ...validatedUser, inboxCounter: 0, email, uid: userId });
            }, {
            req,
            res,
            next,
            successMessage: 'The user successfully saved!',
      });
};
