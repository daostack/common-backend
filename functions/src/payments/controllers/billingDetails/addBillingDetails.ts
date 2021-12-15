import { responseExecutor } from '../../../util';
import { billingDetailsServices } from '../../services/billingDetails'
import {
    IBillingDetailsValidationSchema
} from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { validate } from '../../../util/validate';

export const addBillingDetails = async (req, res, next) => {

    try {
        await validate(req.body, IBillingDetailsValidationSchema);
    } catch (e) {
        return res.status(403).send('Missing arguments');
    }

    await responseExecutor(
        async () => await billingDetailsServices.addBillingDetails(req.body),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}