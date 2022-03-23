import {
    responseExecutor,
    validate,
} from '../../util';
import { createCommonDataValidationScheme } from '../../shared/schemas/createCommon';
import { commonsServices } from '../services';

export const create = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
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
