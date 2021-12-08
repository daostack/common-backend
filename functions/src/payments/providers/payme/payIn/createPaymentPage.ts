import axios from 'axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';

import { paymeApi } from '../../../../settings';

// call to payment provider (client) 
export const createPaymentPage = async (body) => {
    const options = {
        headers: {
            'Content-type': 'application/json'
        },
        ...body
    };
    
    const response = await externalRequestExecutor(
        async () => await axios.post(`${paymeApi}/generate-sale`, options),
        {
            errorCode: ERROR_CODES.PayMeError,
            userMessage:
                'Call failed. Please try again later and if the issue persist contact us.'
        }
    );

    return response.data;
}