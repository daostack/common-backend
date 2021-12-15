import { responseExecutor } from '../../../util';
import { billingDetailsServices } from '../../services/billingDetails'

export const deleteBillingDetails = async (req, res, next) => {

    if (!req.body.userId) return res.status(403).send('Missing arguments');

    await responseExecutor(
        async () => await billingDetailsServices.deleteBillingDetails(req.body.userId),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}