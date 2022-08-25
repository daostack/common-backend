import { responseExecutor } from '../../util';
import { leaveCommonDataValidationScheme } from '../../shared/schemas/leaveCommon';
import { commonsServices } from '../services';

export const leave = async (req, res, next) => {
    await responseExecutor(
        async () => {

            const validated = await leaveCommonDataValidationScheme.validate({ ...req.body, userId: req.user.uid });

            return await commonsServices.leave(validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'You successfully left the common'
        }
    );
};
