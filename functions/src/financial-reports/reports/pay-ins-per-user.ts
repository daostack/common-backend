import { getName } from "../firebase";
import { PayinData } from "../payins";
import { PayinsPerUserRowObject, Report } from './types';


const updatePaymentPerUserReducer = (
  users: Record<string, PayinsPerUserRowObject>,
  payment: PayinData
): Record<string, PayinsPerUserRowObject> => {
  const user = payment.user;
  if (user) {
    if (users[user.uid]) {
      const csvObject = users[user.uid];
      csvObject.payments += 1;
      csvObject.totalAmountUSD.increment(payment.amountUSD);
      csvObject.totalFeesUser.increment(payment.feesUSD);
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

export const payInsPerUser = async (
  payments: PayinData[]
): Promise<Report<'pay-ins-per-user'>> => {
  return Object.values(payments.reduce(updatePaymentPerUserReducer, {}));
};