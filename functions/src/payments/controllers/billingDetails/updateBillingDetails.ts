import { responseExecutor } from '../../../util';
import { billingDetailsServices } from '../../services/billingDetails'
import { IBillingDetailsUpdateValidationSchema } from '../../../shared/interfaces/payments/billingDetails/IBillingDetailsUpdate';
import { validate } from '../../../util/validate';

export const updateBillingDetails = async (req, res, next) => {

    try {
        await validate(req.body, IBillingDetailsUpdateValidationSchema);
    } catch (e) {
        return res.status(403).send('Missing arguments');
    }

    await responseExecutor(
        async () => await billingDetailsServices.updateBillingDetails(req.body),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}