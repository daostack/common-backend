import { axios } from '../../../../util/axios';
import { paymeApi } from '../../../../settings';
import { ICreatePaymentPage } from "../../../../shared/interfaces/payments/payme/ICreatePaymentPage"
import { CommonError } from '../../../../util/errors';


export const createPaymentPage = async (body: ICreatePaymentPage) => {
    try {
        const options = {
            headers: {
                'Content-type': 'application/json'
            },
            ...body
        };

        const res = await axios.post(`${paymeApi}/generate-sale`, options)

        if (!res?.data) throw new CommonError("Calling createPaymentPage failed", { body, response: res })
        return res.data;

    } catch (e) {
        console.error('createPaymentPage', { error: e })
        throw new CommonError("External call failed, try again later")
    }
}