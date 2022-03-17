import {
    responseExecutor,
    validate,
} from '../../util';
import { createCommonDataValidationScheme } from '../../shared/schemas/createCommonDataValidationScheme';
import { commonsServices } from '../services';

export const create = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                userId: req.user.uid,
                ...req.body,
            };

            await validate(payload, createCommonDataValidationScheme);
        
            return await commonsServices.create(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Common created successfully'
        }
    );
};
