import { axios } from '../../../../util/axios';
import { paymeApi } from '../../../../settings';
import { CommonError } from '../../../../util/errors';
import { SALE_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';

interface PaymentBody {
    seller_payme_id: string,
    payme_client_key: string,
    sale_payme_id: string
}

export interface PaymentFees {
    sale_processing_fee: string,
    sale_processing_charge: string,
    sale_discount_fee: string,
    sale_rapid_settlement_fee: string,
    sale_market_fee: string
}

export interface PaymentBuyerDetails {
    buyer_card_mask: string,
    buyer_card_expiry: string,
    buyer_card_brand: string,
    buyer_card_is_foreign: true,
    buyer_name: string,
    buyer_email: string,
    buyer_phone: string,
    buyer_social_id: string
}

export interface PaymePayment {
    seller_payme_id: string,
    seller_id: string,
    sale_payme_id: string,
    sale_payme_code: string,
    transaction_id: string,
    sale_created: string,
    sale_status: SALE_STATUS,
    sale_currency: CURRENCIES,
    sale_price: number,
    sale_price_after_fees: number,
    sale_description: string,
    sale_installments: number,
    sale_vat: string,
    sale_paid_date: string,
    sale_auth_number: string,
    sale_release_date: string,
    sale_fees: PaymentFees,
    sale_buyer_details: PaymentBuyerDetails,
}

interface PaymentResponse {
    items_count: number,
    items: PaymePayment[],
    status_code: 0 | 1
}


export const getPayment = async (body: PaymentBody) => {
    try {
        const options = {
            headers: {
                'Content-type': 'application/json'
            },
            ...body
        };

        const res = await axios.post(`${paymeApi}/get-sales`, options)

        if (!res?.data) throw new CommonError("Calling getPayment failed", { body, response: res })
        const payments = res.data as PaymentResponse;

        return payments.items[0]

    } catch (e) {
        logger.error('getPayment', { error: e })
        throw new CommonError("External call failed, try again later")
    }
}
