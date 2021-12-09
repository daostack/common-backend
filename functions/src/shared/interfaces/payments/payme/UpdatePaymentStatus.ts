import { CURRENCIES } from "../../../enums/CURRENCIES";

export enum NOTIFICATION_TYPE {
    SALE_COMPLETE = "sale-complete",
    SALE_AUTHORIZED = "sale-authorized",
    refund = "refund",
    SALE_FAILURE = "sale-failure",
    SALE_CHARGEBACK = "sale-chargeback",
    SALE_CHARGEBACK_REFUND = "sale-chargeback-refund"
}

export enum SALE_STATUS {
    INITIAL = "initial",
    COMPLETED = "completed",
    REFUNDED = "refunded",
    PARTIAL_REFUND = "partial-refund",
    AUTHORIZED = "authorized",
    VOIDED = "voided",
    PARTIAL_VOID = "partial-void",
    FAILED = "failed",
    CHARGEBACK = "chargeback"
}

export enum PAYME_STATUS {
    ERROR = "error",
    SUCCESS = "success"
}

export interface UpdatePaymentStatusReqPayload {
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

