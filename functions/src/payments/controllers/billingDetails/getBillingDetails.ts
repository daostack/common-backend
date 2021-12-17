import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { billingDetailsServices } from '../../services/billingDetails'


export const getBillingDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const billingDetails = await billingDetailsServices.getBillingDetails(userId);

            if (!billingDetails) throw new NotFoundError(userId);

            logger.info('Getting billing details', { userId });

            return billingDetails;
        },
        {
            req,
            res,
            next,
            successMessage: `Fetched billing details`
        }
    );