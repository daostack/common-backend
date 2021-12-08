import { v4 } from 'uuid';
import { baseUrl } from '../../../../settings';
import { getPaymeKey } from '../../../services/payme/utils';
import { responseExecutor } from '../../../../util';
import { ArgumentError } from '../../../../util/errors';
import { paymePayInService } from '../../../services/payme/payIn';

import {
    GetSaleLinkPaymePayload,
    CURRENCY
} from '../../../../shared/interfaces/payments/createPaymentPage';


// validations and error handling are done here
export const createPaymentPage = async (req, res, next) => {
    const { product_name, sale_price, capture_buyer } = req.query;

    if (
        !product_name ||
        !sale_price ||
        (Number(capture_buyer) !== 0 && Number(capture_buyer) !== 1)
    ) {
        res.status(403).send('Missing arguments');
        throw new ArgumentError('Missing arguments');
    }

    const body: GetSaleLinkPaymePayload = {
        seller_payme_id: await getPaymeKey(),
        sale_price: Number(sale_price),
        currency: CURRENCY.ILS, // hard coding ILS for now
        product_name: String(product_name),
        transaction_id: v4(),
        installments: 1,
        capture_buyer: Number(capture_buyer),
        sale_callback_url: `${baseUrl}/payments/payin/update-payment-status`
    };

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
