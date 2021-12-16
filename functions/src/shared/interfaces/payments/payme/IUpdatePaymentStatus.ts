import { CURRENCIES } from "../../../enums/CURRENCIES";
import {
    NOTIFICATION_TYPE,
    SALE_STATUS,
    PAYME_STATUS
} from '../../../enums/payme/STATUSES';

export interface IUpdatePaymentStatusReqPayload {
    buyer_card_exp: string
    buyer_card_mask: string
    buyer_email: string
    buyer_name: string
    buyer_phone: number
    buyer_social_id: string
    currency: CURRENCIES
    installments: number
    is_token_sale: number
    notify_type: NOTIFICATION_TYPE
    payme_sale_code: number
    payme_sale_id: string
    payme_sale_status: SALE_STATUS
    payme_signature: string
    payme_status: PAYME_STATUS
    payme_transaction_auth_number: number
    payme_transaction_card_brand: string
    payme_transaction_id: string
    payme_transaction_total: number
    payme_transaction_voucher: string
    price: number
    sale_created: Date
    sale_paid_date: Date
    transaction_id: string
}

