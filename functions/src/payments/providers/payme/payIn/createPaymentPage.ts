import axios from 'axios';
import { v4 } from 'uuid';
import { paymeApi, baseUrl } from '../../../../settings';

import { externalRequestExecutor, responseExecutor } from '../../../../util';
import { ArgumentError } from '../../../../util/errors';
import { getPaymeKey } from '../utils';

import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import {
    GetSaleLinkPaymePayload,
    CURRENCY
} from '../../../../shared/interfaces/payments/createPaymentPage';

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
        async () => {
            const options = {
                headers: {
                    'Content-type': 'application/json'
                },
                ...body
            };
            const response = await externalRequestExecutor(
                async () => {
                    return await axios.post(`${paymeApi}/generate-sale`, options);
                },
                {
                    errorCode: ERROR_CODES.CirclePayError,
                    userMessage:
                        'Call failed. Please try again later and if the issue persist contact us.'
                }
            );

            return response.data;
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
};
