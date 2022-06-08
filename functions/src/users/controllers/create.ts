import { responseExecutor } from '../../util/responseExecutor';
import { validate } from '../../util/validate';
import { createUserValidationSchema } from '../../shared/schemas/createUser';
import { usersService } from '../services';
import { auth } from 'firebase-admin';
import { CommonError, UnauthorizedError } from '../../util/errors';
import { userDb } from '../db';

export const createUser = async (req, res, next) => {
  await responseExecutor(
    async () => {

      let userId: string, email: string;

      if (process.env.NODE_ENV !== 'dev') {
        const userData = await auth().verifyIdToken(req.headers.authorization);
        userId = userData.uid;
        email = userData.email;
      } else {
        userId = JSON.parse(req.headers.authorization).uid;
        email = JSON.parse(req.headers.authorization).email;
      }

      if (!userId) throw new UnauthorizedError(req, { userId })

      await validate(req.body, createUserValidationSchema);

      if (await userDb.get(userId, false)) throw new CommonError("user already exists", { userId })

      return await usersService.create({ ...req.body, email, uid: userId });
    }, {
    req,
    res,
    next,
    successMessage: 'The user successfully saved!',
  });
};
