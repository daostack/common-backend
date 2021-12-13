import { baseUrl } from '../../../../settings';
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { responseExecutor } from '../../../../util';
import { paymePayInService } from '../../../services/payme/payIn';
import { validate } from '../../../../util/validate';
import {
    CreatePaymentPagePayload,
    CreatePaymentPagePayloadValidationSchema
} from '../../../../shared/interfaces/payments/payme/CreatePaymentPage';

export const createPaymentPage = async (req, res, next) => {

    try {
        await validate(req.body, CreatePaymentPagePayloadValidationSchema);
    } catch (e) {
        return res.status(403).send('Missing arguments');
    }

    const body: CreatePaymentPagePayload = {
        ...req.body,
        seller_payme_id: await getSellerStoreKey(),
        sale_callback_url: `${baseUrl}/payments/payme/payin/update-payment-status`
    }

    await responseExecutor(
        async () => await paymePayInService.createPaymentPage(body),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
};
