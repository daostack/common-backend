import axios from 'axios';
import { externalRequestExecutor } from '../../../../util';
import { ERROR_CODES } from '../../../../shared/enums/ERROR_CODES';
import { paymeApi } from '../../../../settings';
import { IChargeBuyerTokenRequest } from '../../../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest';
import {
    IChargeBuyerTokenResponse,
} from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse";


export const chargeBuyerToken = async (body: IChargeBuyerTokenRequest): Promise<IChargeBuyerTokenResponse> => {
    const { data } = await externalRequestExecutor(
        async () => {
            const options = {
                headers: {
                    'Content-type': 'application/json'
                },
                ...body,
                sale_return_url: 'https://storage.googleapis.com/common-daostack.appspot.com/public_img/loader.jpeg'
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
