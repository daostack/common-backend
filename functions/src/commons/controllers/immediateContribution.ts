import {
    responseExecutor,
    validate,
} from '../../util';
import { immediateContributionValidationSchema } from '../../shared/schemas/immediateContributionValidationSchema';
import { commonsServices } from '../services';

export const immediateContribution = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                userId: req.user.uid,
                ...req.body,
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
