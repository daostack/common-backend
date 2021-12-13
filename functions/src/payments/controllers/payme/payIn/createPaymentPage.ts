import { baseUrl } from '../../../../settings';
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { responseExecutor } from '../../../../util';
import { paymePayInService } from '../../../services/payme/payIn';
import { validate } from '../../../../util/validate';
import {
    CreatePaymentPagePayload,
    CreatePaymentPagePayloadValidationSchema
} from '../../../../shared/interfaces/payments/payme/CreatePaymentPage';
import { SALE_TYPES } from 'functions/src/shared/enums/payme/SALE_TYPES';

/**
 * Create an embedded Link that can hold 3 types of logic:
 *  1) genearte a buyer token
 *  2) charge the customer and generate a buyer token
 *  3) charge the customer and do not generate a buyer token
 * 
 * @param req.body = {
 *  product_name,
 *  sale_price,
 *  currency,
 *  transaction_id,
 *  user_id,
 *  sale_type: 'token' OR 'charge',
 *  if sale_type === charge then capture_buyer = true or false, else empty
 * }
 * 
 * @returns - link for embedding
 */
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
