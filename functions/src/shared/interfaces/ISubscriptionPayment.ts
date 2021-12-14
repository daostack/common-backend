import { PaymentStatus } from './payments/PaymentStatus';

export interface ISubscriptionPayment {
    /**
     * The id of the payment in the payments collection
     */
    paymentId: string;
  
    /**
     * The current status of the payment
     */
    paymentStatus: PaymentStatus;
}
