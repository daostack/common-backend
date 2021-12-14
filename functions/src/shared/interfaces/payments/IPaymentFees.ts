import { PaymentCurrency } from '../../types/PaymentCurrency';

export interface IPaymentFees {
    /**
     * The amount of the fee in cents of the currency
     */
    amount: number;
  
    /**
     * The currency of the payment
     */
    currency: PaymentCurrency;
}
