import { responseExecutor } from '../../util';
import { deactivateCommonDataValidationScheme } from '../../shared/schemas/deactivateCommon';
import { commonsServices } from '../services';

export const deactivate = async (req, res, next) => {
    await responseExecutor(
        async () => {

            const validated = await deactivateCommonDataValidationScheme.validate({
                ...req.body,
                userId: req.user.uid,
            });

            return await commonsServices.deactivate(validated);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common deactivated successfully'
        }
    );
};
