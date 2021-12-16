import { responseExecutor } from '../../../util';
import { billingDetailsServices } from '../../services/billingDetails'

export const deleteBillingDetails = async (req, res, next) => {

    if (!req.user.uid) return res.status(403).send('Missing arguments');

    await responseExecutor(
        async () => await billingDetailsServices.deleteBillingDetails(req.user.uid),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}