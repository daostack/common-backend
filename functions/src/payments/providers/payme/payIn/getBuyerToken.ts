import { axios } from '../../../../util/axios';
import { paymeApi } from '../../../../settings';
import { CommonError } from '../../../../util/errors';

interface GetBuyerTokenBody {
    payme_client_key: string,
    payme_sale_id: string
}

export interface GetBuyerTokenReponse {
    payme_sale_id: string,
    buyer_key: string,
    buyer_card_mask: string,
    buyer_card_expiry: string,
    buyer_card_brand: string,
    status_code: 0 | 1
}

export const getBuyerToken = async (body: GetBuyerTokenBody) => {
    try {
        const options = {
            headers: {
                'Content-type': 'application/json'
            },
            ...body
        };

        const res = await axios.post(`${paymeApi}/get-buyer-key`, options)

        if (!res?.data) throw new CommonError("Calling getBuyerToken failed", { body, response: res })
        return res.data as GetBuyerTokenReponse;

    } catch (e) {
        logger.error('getBuyerToken', { error: e })
        throw new CommonError("External call failed, try again later")
    }
}
