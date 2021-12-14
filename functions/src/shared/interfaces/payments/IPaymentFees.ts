import { CURRENCIES } from '../../enums/CURRENCIES';

export interface IPaymentFees {
    /**
     * The amount of the fee in cents of the currency
     */
    amount: number;
  
    /**
     * The currency of the payment
     */
    currency: CURRENCIES;
}
