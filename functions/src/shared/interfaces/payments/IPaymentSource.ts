export interface IPaymentSource {
    /**
     * The id of the payment source
     */
    id: string;
  
    /**
     * The type of the payment source
     */
    type: 'card';

    /**
     * Transaction ID as given from the payment processor (provider)
     */
    transactionId: string

    /**
     * sale ID as given from the payment processor (provider)
     */
    saleId: string

    provider: string
}
