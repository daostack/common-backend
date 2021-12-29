import axios from 'axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { paymeApi } from '../../../../settings';
import { ISellerCreationRequest } from '../../../../shared/interfaces/payments/payme/ISellerCreationRequest';
import { ISellerCreationResponse } from '../../../../shared/interfaces/payments/payme/ISellerCreationResponse';

export const createSeller = async (body: ISellerCreationRequest): Promise<ISellerCreationResponse> => {
    const { data } = await externalRequestExecutor(
        async () => {
            const options = {
                headers: {
                    'Content-type': 'application/json'
                },
                ...body
            };

            return await axios.post(`${paymeApi}/create-seller`, options)
        },
        {
            errorCode: ERROR_CODES.PayMeError,
            userMessage:
                'Call failed. Please try again later and if the issue persist contact us.'
        }
    );

    return data;
}
