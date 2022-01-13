import { responseExecutor } from '../../util/responseExecutor';
import { validate } from '../../util/validate';
import { createUserValidationSchema } from '../../shared/schemas/createUserValidationSchema';
import { usersService } from '../services';

export const createUser = async (req, res, next) => {
    await responseExecutor(
        async () => {
          await validate(req.body, createUserValidationSchema);
  
          return await usersService.createUser(req.body);
        }, {
          req,
          res,
          next,
          successMessage: 'The user successfully saved!',
        });
};
