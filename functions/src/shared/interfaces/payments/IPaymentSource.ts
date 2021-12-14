import { PaymentSource } from '../../types/PaymentSource';

export interface IPaymentSource {
    /**
     * The id of the payment source
     */
    id: string;
  
    /**
     * The type of the payment source
     */
    type: PaymentSource;
}
