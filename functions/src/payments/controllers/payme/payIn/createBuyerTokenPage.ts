import { baseUrl } from '../../../../settings';
import { responseExecutor } from '../../../../util';
import { validate } from '../../../../util/validate';
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { paymePayInService } from '../../../services/payme/payIn';

import {
    CreateBuyerTokenPagePayload,
    CreateBuyerTokenPagePayloadValidationSchema
} from '../../../../shared/interfaces/payments/payme/CreateBuyerTokenPage';
import { SALE_TYPES } from '../../../../shared/enums/payme/SALE_TYPES';

/**
 * Endpoint to create a buyer token for given credit card details - no charge
 */
export const createBuyerTokenPage = async (req, res, next) =>
    await responseExecutor(
        async () => {
            await validate(req.body, CreateBuyerTokenPagePayloadValidationSchema);

            const body: CreateBuyerTokenPagePayload = {
                ...req.body,
                sale_type: SALE_TYPES.TOKEN,
                sale_price: 500,
                buyer_perform_validation: true,
                product_name: 'Save card details',
                seller_payme_id: await getSellerStoreKey(),
                sale_callback_url: `${baseUrl}/payments/payme/payin/update-payment-status`
            }

            return await paymePayInService.createBuyerTokenPage(body)
        },
        {
            req,
            res,
            next,
            successMessage: `Buyer token page created`
        }
    );
