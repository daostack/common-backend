import { axios } from '../../../../util/axios';
import { paymeApi } from '../../../../settings';
import { CommonError } from '../../../../util/errors';

interface PaymentFeeBody {
    seller_payme_id: string,
    payme_client_key: string,
    sale_payme_id: string
}

export const getPaymentFee = async (body: PaymentFeeBody) => {
    try {
        const options = {
            headers: {
                'Content-type': 'application/json'
            },
            ...body
        };

        const res = await axios.post(`${paymeApi}/get-sales`, options)

        if (!res?.data) throw new CommonError("Calling createPaymentPage failed", { body, response: res })
        return res.data;

    } catch (e) {
        logger.error('createPaymentPage', { error: e })
        throw new CommonError("External call failed, try again later")
    }
}
