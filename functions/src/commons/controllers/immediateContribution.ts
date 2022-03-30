import {
    responseExecutor,
    validate,
} from '../../util';
import { immediateContributionValidationSchema } from '../../shared/schemas/immediateContribution';
import { commonsServices } from '../services';

export const immediateContribution = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            await validate(payload, immediateContributionValidationSchema);
        
            return await commonsServices.immediateContribution(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Successful contribution'
        }
    );
};
