import { responseExecutor } from '../../util/responseExecutor';
import { validate } from '../../util/validate';
import { updateUserValidationSchema } from '../../shared/schemas/updateUserValidationSchema';
import { usersService } from '../services';

export const updateUser = async (req, res, next) => {
    await responseExecutor(
        async () => {
          await validate(req.body, updateUserValidationSchema);
  
          return await usersService.update(req.body);
        }, {
          req,
          res,
          next,
          successMessage: 'The user successfully updated!',
        });
};
