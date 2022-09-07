import { axios } from '../../../../util/axios';
import { paymeApi } from '../../../../settings';
import { IChargeBuyerTokenRequest } from '../../../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest';
import {
    IChargeBuyerTokenResponse,
} from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse";


export const chargeBuyerToken = async (body: IChargeBuyerTokenRequest): Promise<IChargeBuyerTokenResponse> => {
    const options = {
        headers: {
            'Content-type': 'application/json'
        },
        ...body
    };

    const { data } = await axios.post(`${paymeApi}/generate-sale`, options)


    return data;
}
