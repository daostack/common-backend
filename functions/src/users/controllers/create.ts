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

      // let userId: string, email: string;

      if (!req.headers.authorization || typeof req.headers.authorization !== 'string') {
        throw new UnauthorizedError();
      }


      // if (process.env.NODE_ENV !== 'local') {
      const userData = await auth().verifyIdToken(req.headers.authorization);
      const userId = userData.uid;
      const email = userData.email || '';
      // } else {
      //   userId = JSON.parse(req.headers.authorization).uid;
      //   email = JSON.parse(req.headers.authorization).email;
      // }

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
