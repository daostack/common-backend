
export enum FUNDING_PROCESS_STAGE {
    PENDING_INVOICE_UPLOAD = "pendingInvoiceUpload",
    PENDING_INVOICE_APPROVAL = "pendingInvoiceApproval",
    PENDING_SELLER_APPROVAL = "pendingSellerApproval",
    PENDING_WALLET_TRANSFER = "pendingWalletTransfer",
    PENDING_BANK_WITHDRAWAL = "pendingBankWithdrawal",
    COMPLETED = "completed"
}
