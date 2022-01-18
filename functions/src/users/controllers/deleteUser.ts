import { responseExecutor } from '../../util/responseExecutor';
import { usersService } from '../services';
import { ArgumentError } from '../../util/errors';

export const deleteUser = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const userID = req.params.userID;

            if (!userID) {
                logger.error('Missing userID query parameter: ', { userID });
                throw new ArgumentError('userID', userID);
            }

            return await usersService.delete(userID);
        },
        {
          req,
          res,
          next,
          successMessage: 'The user was successfully deleted!',
        });
};
