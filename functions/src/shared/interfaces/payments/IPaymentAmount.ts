import { CURRENCIES } from '../../enums/CURRENCIES';

export interface IPaymentAmount {
    /**
     * The amount in cents of the currency
     */
    amount: number;
  
    /**
     * The currency of the payment
     */
    currency: CURRENCIES;
}
