import { responseExecutor } from '../../util/responseExecutor';
import { createUserValidationSchema } from '../../shared/schemas/createUser';
import { usersService } from '../services';
import { auth } from 'firebase-admin';
import { CommonError, UnauthorizedError } from '../../util/errors';
import { userDb } from '../db';
import { NextFunction, Request, Response } from 'express';

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
      await responseExecutor(
            async () => {

                  if (!req.headers.authorization || typeof req.headers.authorization !== 'string') {
                        throw new UnauthorizedError();
                  }

                  const userData = await auth().verifyIdToken(req.headers.authorization);
                  const userId = userData.uid;
                  const email = userData.email || '';

                  if (!userId) throw new UnauthorizedError(req, { userId })

                  if (await userDb.get(userId, false)) throw new CommonError("user already exists", { userId })

                  const validatedUser = await createUserValidationSchema.validate(req.body);

                  return await usersService.create({ ...validatedUser, email, uid: userId, tokens: [] });
            }, {
            req,
            res,
            next,
            successMessage: 'The user successfully saved!',
      });
};
