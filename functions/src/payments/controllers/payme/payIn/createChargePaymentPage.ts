import { baseUrl } from '../../../../settings';
import { responseExecutor } from '../../../../util';
import { validate } from '../../../../util/validate';
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { paymePayInService } from '../../../services/payme/payIn';

import {
    CreateChargePaymentPageRequestPayload,
    CreateChargePaymentPageRequestPayloadValidationSchema
} from '../../../../shared/interfaces/payments/payme/CreateChargePaymentPage';

/**
 * Create an embedded Link that can hold 2 types of payment logic:
 *  1) charge the customer and generate a buyer token
 *  2) charge the customer and do not generate a buyer token
*/
export const createChargePaymentPage = async (req, res, next) => {

    try {
        await validate(req.body, CreateChargePaymentPageRequestPayloadValidationSchema);
    } catch (e) {
        return res.status(403).send('Missing arguments');
    }

    const body: CreateChargePaymentPageRequestPayload = {
        ...req.body,
        capture_buyer: req.body.create_buyer_token ? 1 : 0,
        installments: req.body.installments || 1,
        buyer_perform_validation: true,
        seller_payme_id: await getSellerStoreKey(),
        sale_callback_url: `${baseUrl}/payments/payme/payin/update-payment-status`
    }

    await responseExecutor(
        async () => await paymePayInService.createChargePaymentPage(body),
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
};
