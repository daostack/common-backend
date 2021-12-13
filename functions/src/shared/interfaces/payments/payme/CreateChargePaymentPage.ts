import * as yup from 'yup';
import { CURRENCIES } from '../../../enums/CURRENCIES';

export const CreateChargePaymentPageRequestPayloadValidationSchema = yup.object({
    currency: yup.mixed<CURRENCIES>().oneOf(Object.values(CURRENCIES))
        .required(),

    sale_price: yup.number().min(500).required(),

    installments: yup.number().oneOf([1]),

    product_name: yup.string().required(),
    
    user_id: yup.string()
    .required(),
    
    transaction_id: yup.string()
    .required(),

    create_buyer_token: yup.boolean().required()
});

export interface CreateChargePaymentPageRequestPayload {
    currency: CURRENCIES
    sale_price: number
    installments: number
    product_name: string
    user_id: string
    transaction_id: string
    capture_buyer: number
    seller_payme_id: string
    sale_callback_url: string
    buyer_perform_validation: boolean
}

export interface LinkObject {
    link: string
}