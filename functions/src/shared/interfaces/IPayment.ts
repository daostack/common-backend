import { IPaymentBase } from '../interfaces/IPaymentBase';
import { IPendingPayment } from '../interfaces/IPendingPayment';
import { IConfirmedPayment } from '../interfaces/IConfirmedPayment';
import { IPaidPayment } from '../interfaces/IPaidPayment';
import { IFailedPayment } from '../interfaces/IFailedPayment';

export type IPayment = IPaymentBase | IPendingPayment | IConfirmedPayment | IPaidPayment | IFailedPayment;
