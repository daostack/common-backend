import { responseExecutor } from '../../../util';
import { billingDetailsServices } from '../../services/billingDetails'
import {
    IBillingDetailsValidationSchema
} from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { validate } from '../../../util/validate';

export const addBillingDetails = async (req, res, next) => {

    const data = { ...req.body, userId: req.user.uid }

    try {
        await validate(data, IBillingDetailsValidationSchema);
    } catch (e) {
        return res.status(403).send('Missing arguments');
    }

    await responseExecutor(
        async () => await billingDetailsServices.addBillingDetails(data),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}