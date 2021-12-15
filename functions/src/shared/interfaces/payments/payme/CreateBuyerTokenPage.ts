import * as yup from 'yup';
import { SALE_TYPES } from '../../../enums/payme/SALE_TYPES';

export const CreateBuyerTokenPagePayloadValidationSchema = yup.object({    
    user_id: yup.string().required(),
    
    transaction_id: yup.string().required(),

    billing_details_id: yup.string().required(),

    sale_price: yup.number().min(500).required(),

    product_name: yup.string().required()
});

export interface CreateBuyerTokenPagePayload {
    seller_payme_id: string
    sale_callback_url: string
    sale_price: number
    product_name: string
    buyer_perform_validation: boolean
    sale_type: SALE_TYPES.TOKEN
    transaction_id: string
    user_id: string
}