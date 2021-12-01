import { IPaymentBase } from './IPaymentBase';

export interface IPendingPayment extends IPaymentBase {
    status: 'pending';
}
