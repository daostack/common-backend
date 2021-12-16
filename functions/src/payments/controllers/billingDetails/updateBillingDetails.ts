import { responseExecutor } from '../../../util';
import { billingDetailsServices } from '../../services/billingDetails'
import { IBillingDetailsUpdateValidationSchema } from '../../../shared/interfaces/payments/billingDetails/IBillingDetailsUpdate';
import { validate } from '../../../util/validate';

export const updateBillingDetails = async (req, res, next) => {

    const data = { ...req.body, userId: req.user.uid }

    try {
        await validate(data, IBillingDetailsUpdateValidationSchema);
    } catch (e) {
        return res.status(403).send('Missing arguments');
    }

    await responseExecutor(
        async () => await billingDetailsServices.updateBillingDetails(data),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}