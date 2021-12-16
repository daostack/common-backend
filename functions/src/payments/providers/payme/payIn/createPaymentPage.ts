import axios from 'axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { paymeApi } from '../../../../settings';
import { ICreateBuyerTokenPagePayload } from "../../../../shared/interfaces/payments/payme/ICreateBuyerTokenPage"
import { ICreateChargePaymentPageRequestPayload } from "../../../../shared/interfaces/payments/payme/ICreateChargePaymentPage"


export const createPaymentPage = async (body: ICreateBuyerTokenPagePayload | ICreateChargePaymentPageRequestPayload) => {
    const { data } = await externalRequestExecutor(
        async () => {
            const options = {
                headers: {
                    'Content-type': 'application/json'
                },
                ...body
            };

            return await axios.post(`${paymeApi}/generate-sale`, options)
        },
        {
            errorCode: ERROR_CODES.PayMeError,
            userMessage:
                'Call failed. Please try again later and if the issue persist contact us.'
        }
    );

    return data;
}