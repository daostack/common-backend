import { axios } from '../../../../util/axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { paymeApi } from '../../../../settings';
import { ITransferFundsRequest } from '../../../../shared/interfaces/payments/payme/ITransferFundsRequest';


export const transferFunds = async (body: ITransferFundsRequest): Promise<any> => {
    const { data } = await externalRequestExecutor(
        async () => {
            const options = {
                headers: {
                    'Content-type': 'application/json'
                },
                ...body
            };

            return await axios.post(`${paymeApi}/sales`, options)
        },
        {
            errorCode: ERROR_CODES.PayMeError,
            userMessage:
                'Call failed. Please try again later and if the issue persist contact us.'
        }
    );

    return data;
}
