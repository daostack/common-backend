export interface IPaymentSource {
    /**
     * The id of the payment source (reference to the cardId or whatever is being used)
     */
    id: string;

    /**
     * Transaction ID as given from the payment processor (provider)
     */
    transactionId: string

    /**
     * sale ID as given from the payment processor (provider)
     */
    saleId?: string

    provider: string
}
