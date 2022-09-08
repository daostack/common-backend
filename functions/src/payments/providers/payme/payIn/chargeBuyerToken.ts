import { axios } from '../../../../util/axios';
import { paymeApi } from '../../../../settings';
import { IChargeBuyerTokenRequest } from '../../../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest';
import {
    IChargeBuyerTokenResponse,
} from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse";
import { CommonError } from '../../../../util/errors';


export const chargeBuyerToken = async (body: IChargeBuyerTokenRequest): Promise<IChargeBuyerTokenResponse> => {
    try {
        const options = {
            headers: {
                'Content-type': 'application/json'
            },
            ...body
        };

        const res = await axios.post(`${paymeApi}/generate-sale`, options)

        if (!res?.data) throw new CommonError("Calling chargeBuyerToken failed", { body, response: res })
        return res.data;

    } catch (e) {
        logger.error('chargeBuyerToken', { error: e })
        throw new CommonError("External call failed, try again later")
    }
}
