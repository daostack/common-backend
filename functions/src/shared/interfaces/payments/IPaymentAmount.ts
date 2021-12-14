import { PaymentCurrency } from '../types/PaymentCurrency';

export interface IPaymentAmount {
    /**
     * The amount in cents of the currency
     */
    amount: number;
  
    /**
     * The currency of the payment
     */
    currency: PaymentCurrency;
}
