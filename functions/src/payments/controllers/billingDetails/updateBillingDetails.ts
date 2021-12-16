import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { IBillingDetailsUpdateValidationSchema } from '../../../shared/interfaces/payments/billingDetails/IBillingDetailsUpdate';
import { billingDetailsServices } from '../../services/billingDetails'
import { BillingDetailsDb } from '../../db/billingDetails';


export const updateBillingDetails = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const billingDetails = await BillingDetailsDb.get(userId);
        
            if (!billingDetails) throw new NotFoundError(userId);
        
            await validate(req.body, IBillingDetailsUpdateValidationSchema);
        
            logger.info('Updating billing details', { userId }, { ...req.body });        

            return await billingDetailsServices.updateBillingDetails(req.body, userId);
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}
