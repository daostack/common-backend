import { SALE_TYPES } from '../../../enums/payme/SALE_TYPES';
import { CURRENCIES } from '../../../enums/CURRENCIES';

export interface ICreateBuyerTokenPagePayload {
    seller_payme_id: string;
    sale_callback_url: string;
    sale_price: number;
    product_name: string;
    buyer_perform_validation: boolean;
    transaction_id: string;
    sale_return_url: string;
    sale_type?: SALE_TYPES.TOKEN;
    currency?: CURRENCIES;
    capture_buyer?: (0 | 1);
}
