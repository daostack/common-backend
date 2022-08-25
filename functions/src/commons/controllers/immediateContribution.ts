import { responseExecutor, } from '../../util';
import { immediateContributionValidationSchema } from '../../shared/schemas/immediateContribution';
import { commonsServices } from '../services';

export const immediateContribution = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const validated = await immediateContributionValidationSchema.validate({
                ...req.body,
                userId: req.user.uid,
            });

            return await commonsServices.immediateContribution(validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'Successful contribution'
        }
    );
};
