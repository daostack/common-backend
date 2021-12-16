import axios from 'axios';
import { UnauthorizedError } from "../../../../util/errors";
import { md5Verification } from "../../../providers/payme/utils";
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

    const { payme_transaction_id, payme_signature, payme_sale_id } = data;

    if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
        console.log('md5 validation failed')
        throw new UnauthorizedError()
    };

    return data;
}