import * as yup from 'yup';
import { CURRENCIES } from '../../../enums/CURRENCIES';

enum SALE_TYPES {
    TOKEN = 'token',
    CHARGE = 'charge'
}

export const CreatePaymentPagePayloadValidationSchema = yup.object({
    currency: yup.mixed<CURRENCIES>().oneOf(Object.values(CURRENCIES))
        .required(),

    sale_price: yup.number().min(500)
        .required(),

    installments: yup.number().oneOf([1]),

    product_name: yup.string().required(),

    
    user_id: yup.string()
    .required(),
    
    transaction_id: yup.string()
    .required(),
    
    sale_type: yup.mixed<SALE_TYPES>().oneOf(Object.values(SALE_TYPES))
    .required(),    

    capture_buyer: yup.boolean().when('sale_type', {
        is: SALE_TYPES.TOKEN,
        then: yup.boolean().required()
    }),
});

export interface CreatePaymentPagePayload extends yup.InferType<typeof CreatePaymentPagePayloadValidationSchema> {
    seller_payme_id: string

    sale_callback_url: string
}

export interface PaymentPage {
    status_code: number,
    sale_url: string
    payme_sale_id: string
    payme_sale_code: number,
    price: number,
    transaction_id: string
    currency: CURRENCIES,
    sale_payment_method: string,
    payme_transaction_id: string
}

export interface LinkObject {
    link: string
}