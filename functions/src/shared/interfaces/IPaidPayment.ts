import { IPaymentBase } from './IPaymentBase';

export interface IPaidPayment extends IPaymentBase {
    status: 'paid';
}
