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
