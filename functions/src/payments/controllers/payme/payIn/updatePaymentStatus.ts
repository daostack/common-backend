import { responseExecutor } from '../../../../util';
import { paymePayInService } from '../../../services/payme/payIn'
import { md5Verification } from '../../../providers/payme/utils';
import { UnauthorizedError } from '../../../../util/errors';

export const updatePaymentStatus = async (req, res, next) => {
    const { body } = req;

    const { payme_signature, transaction_id, payme_sale_id } = body;

    if (!md5Verification(payme_signature, transaction_id, payme_sale_id)) {
        console.log('md5 verification failed - PayMe updatePaymentStatus')
        res.status(403).send('An error occured')
    }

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