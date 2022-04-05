import { responseExecutor } from '../../util/responseExecutor';
import { validate } from '../../util/validate';
import { createUserValidationSchema } from '../../shared/schemas/createUser';
import { usersService } from '../services';
import { auth } from 'firebase-admin';
import { UnauthorizedError } from '../../util/errors';

export const createUser = async (req, res, next) => {
  await responseExecutor(
    async () => {

      let userId: string, email: string;

      if (process.env.NODE_ENV !== 'local') {
        const userData = await auth().verifyIdToken(req.headers.authorization);
        userId = userData.uid;
        email = userData.email;
      } else {
        userId = JSON.parse(req.headers.authorization).uid;
        email = JSON.parse(req.headers.authorization).email;
        console.log(req.body)
      }

      if (!userId) throw new UnauthorizedError(req, { userId })

      const validatedUser = await validate(req.body, createUserValidationSchema);

      return await usersService.create({ ...validatedUser, email, uid: userId });
    }, {
    req,
    res,
    next,
    successMessage: 'The user successfully saved!',
  });
};
