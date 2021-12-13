import * as yup from 'yup';
import { SALE_TYPES } from '../../../enums/payme/SALE_TYPES';

export const CreateBuyerTokenPagePayloadValidationSchema = yup.object({    
    user_id: yup.string()
    .required(),
    
    transaction_id: yup.string()
    .required()
});

export interface CreateBuyerTokenPagePayload extends yup.InferType<typeof CreateBuyerTokenPagePayloadValidationSchema> {
    seller_payme_id: string

    sale_callback_url: string

    sale_amount: number

    product_name: string

    sale_type: SALE_TYPES.TOKEN
}