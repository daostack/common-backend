import { IPayment } from '../../../shared/interfaces/IPayment';

const successfulStatuses = ['confirmed', 'paid'];
const terminalStatuses = ['paid', 'failed'];
const failedStatuses = ['failed'];

export const isSuccessful = (payment: IPayment): boolean =>
  successfulStatuses.some(status => status === payment.status);

export const isFinalized = (payment: IPayment): boolean =>
  terminalStatuses.some(status => status === payment.status);

export const isPending = (payment: IPayment): boolean =>
  payment.status === 'pending';

export const isFailed = (payment: IPayment): boolean =>
  failedStatuses.some(status => status === payment.status);
