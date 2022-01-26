import {IUser} from 'interfaces/index';
import {IPaymentAmount} from 'interfaces/payments/IPaymentAmount';

export const getName = (user: IUser) =>
  user.displayName || (user && `${user.firstName} ${user.lastName}`);

export const getDollarsFromCents = (amount?: IPaymentAmount | number) => (typeof amount === 'object' ? amount.amount : amount || 0) * 0.01;
