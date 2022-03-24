import {
    responseExecutor,
    validate,
} from '../../util';
import { leaveCommonDataValidationScheme } from '../../shared/schemas/leaveCommon';
import { commonsServices } from '../services';

export const leave = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = { ...req.body }
            payload.userId = req.user.uid

            await validate(payload, leaveCommonDataValidationScheme);

            return await commonsServices.leave(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'You successfully left the common'
        }
    );
};
