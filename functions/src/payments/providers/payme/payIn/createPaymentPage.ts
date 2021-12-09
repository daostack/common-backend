import axios from 'axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { PaymentPage } from '../../../../shared/interfaces/payments/payme/CreatePaymentPage';
import { paymeApi } from '../../../../settings';

export const createPaymentPage = async (body): Promise<PaymentPage> => {
    const options = {
        headers: {
            'Content-type': 'application/json'
        },
        ...body
    };

    const { data }: { data: PaymentPage } = await externalRequestExecutor(
        async () => await axios.post(`${paymeApi}/generate-sale`, options),
        {
            errorCode: ERROR_CODES.PayMeError,
            userMessage:
                'Call failed. Please try again later and if the issue persist contact us.'
        }
    );

    return data;
}