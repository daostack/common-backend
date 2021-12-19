import { baseUrl } from '../../../../settings';
import { responseExecutor } from '../../../../util';
import { validate } from '../../../../util/validate';
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { paymePayInService } from '../../../services/payme/payIn';
import {
    ICreateChargePaymentPageRequestPayload,
    CreateChargePaymentPageRequestPayloadValidationSchema
} from '../../../../shared/interfaces/payments/payme/ICreateChargePaymentPage';


/**
 * Create an embedded Link that can hold 2 types of payment logic:
 *  1) charge the customer and generate a buyer token
 *  2) charge the customer and do not generate a buyer token
*/
export const createChargePaymentPage = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            await validate(req.body, CreateChargePaymentPageRequestPayloadValidationSchema);

            const { transactionId, salePrice, installments, productName, createBuyerToken, currency } = req.body;

            const body: ICreateChargePaymentPageRequestPayload = {
                transaction_id: transactionId,
                sale_price: salePrice,
                product_name: productName,
                market_fee: 0,
                currency,
                capture_buyer: Number(createBuyerToken),
                installments: installments || 1,
                seller_payme_id: await getSellerStoreKey(),
                sale_callback_url: `${baseUrl}/payments/payme/payin/update-transaction-status`
            }

            logger.notice(`Creating a charge payment page, save token: ${Number(createBuyerToken)}`,
                { userId },
                { ...body });

            return { link: await paymePayInService.createChargePaymentPage(body, userId) }
        },
        {
            req,
            res,
            next,
            successMessage: `Created a charge payment page`
        }
    );
