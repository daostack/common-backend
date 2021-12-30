import {getName} from './../firebase';
import {PaymentType, PaymentStatus} from './old-interface';
import {SubscriptionStatus} from 'types/SubscriptionStatus';
import {PaymentData} from './PaymentData';

// eslint-disable-next-line @typescript-eslint/ban-types
export interface CommonCSVData {
  common: string;
}
export interface UserCSVData {
  user: string;
  userId: string;
}
interface FounderCSVData {
  founder: string;
  founderEmail: string;
}

type Empty = '';

export type PaymentRowData = {
  paymentId: string;
  userEmail: string;
  commonId: string;
  type: PaymentType | Empty;
  subscriptionStatus: SubscriptionStatus | Empty;
  paymentStatus: PaymentStatus | Empty;
  date: string;
  amount: string;
  fees: string;
  joinProposalId: string;
  common: string;
} & CommonCSVData &
  UserCSVData &
  FounderCSVData;

export interface PaymentPerUserRowObject {
  email: string;
  userId: string;
  name: string;
  totalAmountUSD: number;
  totalFeesUser: number;
  payments: number;
  subscriptions: number;
  activeSubscriptions: number;
}

export const paymentDataToPaymentPerUserRows = (
  payments: PaymentData[]
): PaymentPerUserRowObject[] => {
  const updatePaymentPerUserReducer = (
    users: Record<string, PaymentPerUserRowObject>,
    payment: PaymentData
  ): Record<string, PaymentPerUserRowObject> => {
    const user = payment.user;
    if (user) {
      if (users[user.uid]) {
        const csvObject = users[user.uid];
        csvObject.payments += 1;
        csvObject.totalAmountUSD += payment.amountUSD;
        csvObject.totalFeesUser += payment.feesUSD;
        if (payment.subscription) {
          csvObject.subscriptions += 1;
          if (payment.subscription.status === 'Active') {
            csvObject.activeSubscriptions += 1;
          }
        }
      } else {
        users[user.uid] = {
          email: user.email,
          userId: user.uid,
          name: getName(user),
          totalAmountUSD: payment.amountUSD,
          totalFeesUser: payment.feesUSD,
          payments: 1,
          subscriptions: (payment.subscription && 1) || 0,
          activeSubscriptions: payment.subscription?.status === 'Active' ? 1 : 0
        };
      }
    }
    return users;
  };

  return Object.values(payments.reduce(updatePaymentPerUserReducer, {}));
};

export interface UserPaymentPerCommonRowObject {
  commonId: string;
  common: string;
  email: string;
  userId: string;
  name: string;
  subscriptionStatus: SubscriptionStatus | Empty;
  totalPaidUSD: number;
  totalFailedPaymentUSD: number;
  feesUSD: number;
  payments: number;
}

/**
 * 
 * @param payments 
 * @returns 
 */

export const paymentDataToUserPaymentsPerCommonRows = (
  payments: PaymentData[]
): UserPaymentPerCommonRowObject[] => {
  const updateUserPaymentsPerCommonReducer = (
    data: Record<string, UserPaymentPerCommonRowObject>,
    payment: PaymentData
  ): Record<string, UserPaymentPerCommonRowObject> => {
    const common = payment.common;
    const user = payment.user;
    if (common && user) {
      const key = `${common.id}-${user.email}`;
      const csvObject = data[key];
      if (csvObject) {
        csvObject.payments += 1;
        if(payment.failed) {
          csvObject.totalFailedPaymentUSD += payment.amountUSD;
        } else {
          csvObject.totalPaidUSD += payment.payIn;
          csvObject.feesUSD += payment.feesUSD;
        }
      } else {
        data[key] = {
          commonId: payment.commonData.commonId,
          common: payment.commonData.common,
          name: payment.userData.name,
          email: payment.userData.email,
          userId: payment.userData.userId,
          payments: 1,
          subscriptionStatus: payment.subscription?.status || '',
          totalPaidUSD: payment.failed ? 0 : payment.payIn,
          feesUSD: payment.feesUSD,
          totalFailedPaymentUSD: payment.failed ? payment.amountUSD : 0,
        };
      }
    }
    return data;
  };
  // expect subscription payment.subscription.charges should be equal to paid per user for common.
  return Object.values(payments.reduce(updateUserPaymentsPerCommonReducer, {}));
};

export interface CommonPaymentPerCommonRowObject {
  id: string;
  name: string;
  balanceUSD: number;
  raisedUSD: number;
  totalPaymentsUSD: number;
  payments: number;
  founder: string,
  founderEmail: string
}

export const paymentDataToCommonPaymentsRows = (
  payments: PaymentData[]
): CommonPaymentPerCommonRowObject[] => {
  const updateUserPaymentsPerCommonReducer = (
    data: Record<string, CommonPaymentPerCommonRowObject>,
    payment: PaymentData
  ): Record<string, CommonPaymentPerCommonRowObject> => {
    const common = payment.common;
    if (common) {
      const key = common.id;
      const csvObject = data[key];
      if (csvObject) {
        if(!payment.failed) {
          csvObject.payments += 1;
          csvObject.totalPaymentsUSD += payment.payIn;
        }
      } else {
        data[key] = {
          id: payment.commonData.commonId,
          name: payment.commonData.common,
          balanceUSD: payment.common?.balance * 0.01,
          raisedUSD: payment.common?.raised * 0.01,
          totalPaymentsUSD: payment.payIn,
          payments: 1,
          founder: payment.founderData.name,
          founderEmail: payment.founderData.founderEmail,
        };
      }
    }
    return data;
  };
  return Object.values(payments.reduce(updateUserPaymentsPerCommonReducer, {}));
};
