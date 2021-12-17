import * as yup from 'yup';
import { CURRENCIES } from "../../../enums/CURRENCIES";

export const IChargeBuyerTokenRequestValidationSchema = yup.object({    
    seller_payme_id: yup.string().required(),
    sale_price: yup.number().min(500).required(),
    currency: yup.mixed<CURRENCIES>().oneOf(Object.values(CURRENCIES)).required(),
    product_name: yup.string().required(),
    buyer_key: yup.string().required(),
    transaction_id: yup.string().required(),
    market_fee: yup.number().equals([0]).required()
});

export type IChargeBuyerTokenRequest = yup.InferType<typeof IChargeBuyerTokenRequestValidationSchema>;

