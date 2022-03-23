import {
    responseExecutor,
    validate,
} from '../../util';
import { deactivateCommonDataValidationScheme } from '../../shared/schemas/deactivateCommon';
import { commonsServices } from '../services';

export const deactivate = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            await validate(payload, deactivateCommonDataValidationScheme);

            return await commonsServices.deactivate(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Common deactivated successfully'
        }
    );
};
