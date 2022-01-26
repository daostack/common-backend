import {SubscriptionStatus} from 'types/SubscriptionStatus';
import {IPayment, PaymentStatus} from '../firebase/old-interface';
import {PayinData as PayinData} from '../payins';
import {CurrencyAmount} from '../CurrencyAmount';

export type Empty = '';

export const NONE_PAYING_MEMBER = 'NonePayingMember';

export interface PayinRowObject {
  date: string;
  paymentId: string;
  type: IPayment['type'] | Empty;
  amount: CurrencyAmount;
  fees: CurrencyAmount;
  transactionTotal: CurrencyAmount;
  payIn: CurrencyAmount;
  paymentStatus: PaymentStatus;
  email: string;
  name: string;
  commonId: string;
  founder: string;
  founderEmail: string;
}

export interface UserPayinsPerCommonRowObject {
  commonId: string;
  common: string;
  email: string;
  userId: string;
  name: string;
  subscriptionStatus: SubscriptionStatus | Empty | typeof NONE_PAYING_MEMBER;
  totalPaidUSD: CurrencyAmount;
  totalFailedPaymentUSD: CurrencyAmount;
  feesUSD: CurrencyAmount;
  payments: number;
}

export interface PayinsPerUserRowObject {
  email: string;
  userId: string;
  name: string;
  totalAmountUSD: CurrencyAmount;
  totalFeesUser: CurrencyAmount;
  payments: number;
  subscriptions: number;
  activeSubscriptions: number;
}

export interface CommonPayinsRowObject {
  id: string;
  name: string;
  balanceUSD: CurrencyAmount;
  raisedUSD: CurrencyAmount;
  totalPaymentsUSD: CurrencyAmount;
  payments: number;
  founder: string;
  founderEmail: string;
}

export type ReportName =
  | 'pay-ins-common'
  | 'pay-ins-per-user'
  | 'user-pay-ins-per-common'
  | 'commons-balance';

export type Report<T extends ReportName> = T extends 'pay-ins-common'
  ? PayinRowObject[]
  : T extends 'pay-ins-per-user'
  ? PayinsPerUserRowObject[]
  : T extends 'user-pay-ins-per-common'
  ? UserPayinsPerCommonRowObject[]
  : T extends 'commons-balance'
  ? CommonPayinsRowObject[]
  : undefined;

export type ReportCSV<T extends ReportName> = T extends 'pay-ins-common'
  ? string
  : T extends 'pay-ins-per-user'
  ? string
  : T extends 'user-pay-ins-per-common'
  ? string
  : T extends 'commons-balance'
  ? string
  : undefined;

export type ReportCreator<T extends ReportName> = (
  payins: PayinData[]
) => Promise<Report<T>>;
