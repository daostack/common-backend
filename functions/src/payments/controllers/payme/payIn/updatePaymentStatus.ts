import { responseExecutor } from '../../../../util';
import { paymePayInService } from '../../../services/payme/payIn'

export const updatePaymentStatus = async (req, res, next) => {
    const { body } = req;

    await responseExecutor(
        async () => await paymePayInService.updatePaymentStatus(body),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
}