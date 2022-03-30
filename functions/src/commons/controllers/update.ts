import {
    responseExecutor,
    validate,
} from '../../util';
import { updateCommonDataValidationScheme } from '../../shared/schemas/updateCommon';
import { commonsServices } from '../services';

export const update = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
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
