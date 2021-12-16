import { responseExecutor } from '../../../util';
import { ArgumentError, AlreadyExistsError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { IBillingDetailsValidationSchema } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { billingDetailsServices } from '../../services/billingDetails'
import { BillingDetailsDb } from '../../db/billingDetails';


export const addBillingDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const existingBillingDetails = await BillingDetailsDb.get(userId);

            if (existingBillingDetails) throw new AlreadyExistsError(userId)

            try {
                await validate(req.body, IBillingDetailsValidationSchema);
            } catch (e) {
                throw new ArgumentError('Add billing details')
            }

            logger.info(`Adding billing details`, { userId }, { ...req.body });

            return await billingDetailsServices.addBillingDetails(req.body, userId);
        },
        {
            req,
            res,
            next,
            successMessage: `Added billing details`
        }
    );