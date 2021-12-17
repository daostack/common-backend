import * as yup from 'yup';
import { CURRENCIES } from '../../../enums/CURRENCIES';

export const CreateChargePaymentPageRequestPayloadValidationSchema = yup.object({
    currency: yup.mixed<CURRENCIES>().oneOf(Object.values(CURRENCIES))
        .required(),

    salePrice: yup.number().min(500).required(),

    installments: yup.number().oneOf([1]),

    productName: yup.string().required(),
    
    transactionId: yup.string()
    .required(),

    createBuyerToken: yup.boolean().required()
});

export interface ICreateChargePaymentPageRequestPayload {
    currency: CURRENCIES
    sale_price: number
    installments: number
    product_name: string
    transaction_id: string
    capture_buyer: number
    seller_payme_id: string
    sale_callback_url: string
    market_fee: number
}
