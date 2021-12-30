import {
  IUser,
} from 'interfaces/index';
import {
  IPaymentAmount
} from 'interfaces/payments/IPaymentAmount'

export const getName = (user: IUser) =>
  user.displayName || (user && `${user.firstName} ${user.lastName}`);

export const getAmountUSD = (amount: IPaymentAmount) => amount?.amount * 0.01;
