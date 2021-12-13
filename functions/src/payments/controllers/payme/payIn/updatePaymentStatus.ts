import { responseExecutor } from '../../../../util';
import { paymePayInService } from '../../../services/payme/payIn'
// import { md5Verification } from '../../../providers/payme/utils';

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