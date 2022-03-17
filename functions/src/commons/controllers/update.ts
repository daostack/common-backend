import {
    responseExecutor,
    validate,
} from '../../util';
import { updateCommonDataValidationScheme } from '../../shared/schemas/updateCommonDataValidationScheme';
import { commonsServices } from '../services';

export const update = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                userId: req.user.uid,
                ...req.body,
            };

            await validate(payload, updateCommonDataValidationScheme);

            return await commonsServices.update(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Common updated successfully'
        }
    );
};
