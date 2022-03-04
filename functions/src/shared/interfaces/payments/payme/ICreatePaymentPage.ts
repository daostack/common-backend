import { CURRENCIES } from '../../../enums/CURRENCIES';
import { SALE_TYPES } from '../../../enums/payme/SALE_TYPES';

export interface ICreatePaymentPage {
    seller_payme_id: string
    sale_callback_url: string
    sale_price: number
    product_name: string
    buyer_perform_validation?: boolean
    sale_type?: SALE_TYPES.TOKEN
    transaction_id: string
    sale_return_url: string
    currency?: CURRENCIES
    capture_buyer?: number
}
