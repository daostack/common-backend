import { IPaymentBase } from './IPaymentBase';

export interface IConfirmedPayment extends IPaymentBase {
    status: 'confirmed';
}
