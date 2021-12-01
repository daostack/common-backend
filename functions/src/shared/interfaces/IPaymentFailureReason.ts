import { PaymentFailureResponseCodes } from '../types/PaymentFailureResponseCodes';

export interface IPaymentFailureReason {
    /**
     * The error code, returned from Circle
     */
    errorCode: PaymentFailureResponseCodes;
  
    /**
     * Short description about why the payment failure, taken
     * from the Circle documentation. Can be shown to the user
     */
    errorDescription: string;
}
