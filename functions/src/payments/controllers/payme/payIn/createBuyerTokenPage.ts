import { baseUrl } from '../../../../settings';
import { responseExecutor } from '../../../../util';
import { validate } from '../../../../util/validate';
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { paymePayInService } from '../../../services/payme/payIn';

import {
    ICreateBuyerTokenPagePayload,
    CreateBuyerTokenPagePayloadValidationSchema
} from '../../../../shared/interfaces/payments/payme/ICreateBuyerTokenPage';
import { SALE_TYPES } from '../../../../shared/enums/payme/SALE_TYPES';

/**
 * Endpoint to create a buyer token for given credit card details - no charge
 */
export const createBuyerTokenPage = async (req, res, next) =>
    await responseExecutor(
        async () => {
            await validate(req.body, CreateBuyerTokenPagePayloadValidationSchema);

            const { user: { uid: userId } } = req;

            const { transactionId } = req.body;

            const body: ICreateBuyerTokenPagePayload = {
                transaction_id: transactionId,
                sale_type: SALE_TYPES.TOKEN,
                sale_price: 500,
                buyer_perform_validation: true,
                product_name: 'Save card details',
                seller_payme_id: await getSellerStoreKey(),
                sale_callback_url: `${baseUrl}/payments/payme/payin/update-payment-status`
            }

            logger.notice(`Creating a buyer token creation page`,
                { userId },
                { ...body });

            return { link: await paymePayInService.createBuyerTokenPage(body, userId) }
        },
        {
            req,
            res,
            next,
            successMessage: `Created a buyer token generation page`
        }
    );
