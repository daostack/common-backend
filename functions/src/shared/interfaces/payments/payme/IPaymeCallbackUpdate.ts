import { CURRENCIES } from "../../../enums/CURRENCIES";
import {
    NOTIFICATION_TYPE,
    SALE_STATUS,
    PAYME_STATUS
} from '../../../enums/payme/STATUSES';


export interface IPaymeCallbackUpdate {
    buyer_card_exp: string
    buyer_card_is_foreign: string
    buyer_card_mask: string
    buyer_email: string
    buyer_key: string
    buyer_name: string
    buyer_phone: string
    buyer_social_id: string
    currency: CURRENCIES
    installments: string
    is_token_sale: string
    notify_type: NOTIFICATION_TYPE
    payme_sale_code: string
    payme_sale_id: string
    payme_sale_status: SALE_STATUS
    payme_signature: string
    payme_status: PAYME_STATUS
    payme_transaction_auth_number: string
    payme_transaction_card_brand: string
    payme_transaction_id: string
    payme_transaction_total: string
    payme_transaction_voucher: string
    price: string
    sale_created: Date
    sale_paid_date: Date
    sale_status: SALE_STATUS
    status_code: string
    status_error_code: string,
    status_error_details: string | null
    transaction_id: string
}

