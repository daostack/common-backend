import {
  ICommon,
  IPaymentAmount,
  IUser
} from '../../functions/src/shared/interfaces';
import {PaymentStatus} from '../../functions/src/shared/types/PaymentStatus';
import {PaymentType} from '../../functions/src/shared/types/PaymentType';
import {SubscriptionStatus} from '../../functions/src/shared/types/SubscriptionStatus';
import {timestampToDateString} from '../firebase';
import {PaymentData} from '../types';

// eslint-disable-next-line @typescript-eslint/ban-types
export interface CommonCSVData {
  common: string;
}
export interface UserCSVData {
  user: string;
  userId: string;
}
interface FounderCSVData {
  founder: string,
  founderEmail: string,
}

type Empty = '';

export type PaymentCSVObject = {
  paymentId: string;
  userEmail: string;
  commonId: string;
  type: PaymentType | Empty;
  subscriptionStatus: SubscriptionStatus | Empty;
  paymentStatus: PaymentStatus | Empty;
  date: string;
  amount: string;
  fees: string;
  proposalId: string;
  common: string;
} & CommonCSVData &
  UserCSVData & FounderCSVData;

const getName = (user: IUser) =>
  user.displayName || (user && `${user.firstName} ${user.lastName}`);
const getAmountUSD = (amount: IPaymentAmount) => amount.amount * 0.01;

export const paymentDataToPaymentCSVObject = (
  row: PaymentData
): PaymentCSVObject => {
  const formatCommon = (common?: ICommon): CommonCSVData => {
    return {
      common: common?.name || ''
    };
  };
  const formatUser = (user?: IUser) => {
    return {
      user: (user && getName(user)) || '',
      userId: user?.uid || ''
    };
  };
  const formatFounder = (founder?: IUser) => {
    return {
      founder: (founder && getName(founder)) || '',
      founderEmail: (founder && founder.email) || ''
    };
  };
  const {payment} = row;
  const userEmail = row.user?.email || '';
  const commonId = row.common?.id || '';
  const type = row.payment.type || '';
  return {
    paymentId: payment.id,
    userEmail,
    commonId,
    type,
    subscriptionStatus: row.subscription?.status || '',
    paymentStatus: payment.status,
    date: timestampToDateString(payment.createdAt),
    amount: `$${getAmountUSD(payment.amount)}`,
    fees: `$${getAmountUSD(payment.fees)}`,
    proposalId: payment.proposalId,
    ...(row.common && formatCommon(row.common)),
    ...(row.user && formatUser(row.user)),
    ...(row.commonFounder && formatFounder(row.commonFounder))
  };
};

interface PaymentCSVPerUserObject {
  email: string;
  userId: string;
  name: string;
  totalAmountUSD: number;
  totalFeesUser: number;
  payments: number;
  subscriptions: number;
  activeSubscriptions: number;
}

export const paymentDataToPaymentCSVPerUser = (
  rows: PaymentData[]
): PaymentCSVPerUserObject[] => {
  const updatePaymentCSVPerUser = (
    users: Record<string, PaymentCSVPerUserObject>,
    row: PaymentData
  ): Record<string, PaymentCSVPerUserObject> => {
    const user = row.user;
    if (user) {
      if (users[user.uid]) {
        const csvObject = users[user.uid];
        csvObject.payments += 1;
        csvObject.totalAmountUSD += getAmountUSD(row.payment.amount);
        csvObject.totalFeesUser += getAmountUSD(row.payment.fees);
        if (row.subscription) {
          csvObject.subscriptions += 1;
          if (row.subscription.status === 'Active') {
            csvObject.activeSubscriptions += 1;
          }
        }
      } else {
        users[user.uid] = {
          email: user.email,
          userId: user.uid,
          name: getName(user),
          totalAmountUSD: getAmountUSD(row.payment.amount),
          totalFeesUser: getAmountUSD(row.payment.fees),
          payments: 1,
          subscriptions: (row.subscription && 1) || 0,
          activeSubscriptions: row.subscription?.status === 'Active' ? 1 : 0
        };
      }
    }
    return users;
  };

  return Object.values(rows.reduce(updatePaymentCSVPerUser, {}));
};
