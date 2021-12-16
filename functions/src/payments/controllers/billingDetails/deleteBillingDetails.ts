import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { billingDetailsServices } from '../../services/billingDetails';
import { BillingDetailsDb } from '../../db/billingDetails';


export const deleteBillingDetails = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;
        
            const billingDetails = await BillingDetailsDb.get(userId);
        
            if (!billingDetails) throw new NotFoundError(userId);
        
            logger.notice(`Deleting billing details`, { userId }, { billingDetails });
        
            await billingDetailsServices.deleteBillingDetails(userId);
        
            return billingDetails;
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}
