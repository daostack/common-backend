import { IPaymentBase } from './IPaymentBase';
import { IPaymentFailureReason } from './IPaymentFailureReason';

export interface IFailedPayment extends IPaymentBase {
    status: 'failed';
  
    failure: IPaymentFailureReason;
}
