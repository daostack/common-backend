import axios from 'axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { paymeApi } from '../../../../settings';
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { ISellerRequest } from '../../../../shared/interfaces/payments/payme/ISellerRequest';

export const createSellerRequest = async (body: ISellerRequest): Promise<any> => {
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
