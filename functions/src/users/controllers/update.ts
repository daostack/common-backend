import { responseExecutor } from '../../util/responseExecutor';
import { updateUserValidationSchema } from '../../shared/schemas/updateUser';
import { usersService } from '../services';

export const updateUser = async (req, res, next) => {
  await responseExecutor(
    async () => {
      const validatedData = await updateUserValidationSchema.validate(req.body)

      return await usersService.update(validatedData);
    }, {
    req,
    res,
    next,
    successMessage: 'The user successfully updated!',
  });
};
