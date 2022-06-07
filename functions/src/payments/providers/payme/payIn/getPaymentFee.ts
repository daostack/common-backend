import { axios } from '../../../../util/axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { paymeApi } from '../../../../settings';


export const getPaymentFee = async (body): Promise<any> => {
    const { data } = await externalRequestExecutor(
        async () => {
            const options = {
                headers: {
                    'Content-type': 'application/json'
                },
                ...body
            };

            return await axios.post(`${paymeApi}/get-sales`, options)
        },
        {
            errorCode: ERROR_CODES.PayMeError,
            userMessage:
                'Could not fetch fees!.'
        }
    );

    return data;
}
