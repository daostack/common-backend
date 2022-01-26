import {CurrencyAmount} from '../CurrencyAmount';
import {CreateUserRef, getAllCollectionDocuments, getName} from '../firebase';
import {IUser} from 'interfaces/IUser';
import {
  NONE_PAYING_MEMBER,
  Report,
  UserPayinsPerCommonRowObject
} from './types';
import {PayinData} from '../payins';

/**
 * Payment data to user payments per common rows
 * @param payments
 * @returns
 */

export const userPayInsPerCommon = async (
  payments: PayinData[]
): Promise<Report<'user-pay-ins-per-common'>> => {
  const updateUserPaymentsPerCommonReducer = (
    rows: Record<string, UserPayinsPerCommonRowObject>,
    payment: PayinData
  ): Record<string, UserPayinsPerCommonRowObject> => {
    const common = payment.common;
    const user = payment.user;
    if (common && user) {
      const key = `${common.id}-${user.id}`;
      const csvObject = rows[key];
      if (csvObject) {
        csvObject.payments += 1;
        if (payment.failed) {
          csvObject.totalFailedPaymentUSD.increment(payment.amountUSD);
        } else {
          csvObject.totalPaidUSD.increment(payment.payIn);
          csvObject.feesUSD.increment(payment.feesUSD);
        }
      } else {
        rows[key] = {
          commonId: payment.commonData.commonId,
          common: payment.commonData.common,
          name: payment.userData.name,
          email: payment.userData.email,
          userId: payment.userData.userId,
          payments: 1,
          subscriptionStatus: payment.subscription?.status || '',
          totalPaidUSD: payment.failed ? new CurrencyAmount() : payment.payIn,
          feesUSD: payment.feesUSD,
          totalFailedPaymentUSD: payment.failed
            ? payment.amountUSD
            : new CurrencyAmount()
        };
      }
    }
    return rows;
  };
  // expect subscription payment.subscription.charges should be equal to paid per user for common.
  const rows = payments.reduce(updateUserPaymentsPerCommonReducer, {});
  const allCommons = await getAllCollectionDocuments('daos');
  await Promise.all(
    allCommons.reduce((accumulator, common) => {
      if (common) {
        common.members.forEach((member) => {
          const key = `${common.id}-${member.userId}`;
          if (!rows[key]) {
            // eslint-disable-next-line no-console
            // console.log(
            //   `user ${member.userId} non paying member in common ${common.id}`
            // );
            accumulator.push(
              CreateUserRef(member.userId)
                .get()
                .then((snapshot) => {
                  const user = snapshot.data() as IUser;
                  rows[key] = {
                    commonId: common.id,
                    common: common.name,
                    name: getName(user),
                    email: user.email,
                    userId: user.uid,
                    subscriptionStatus: NONE_PAYING_MEMBER,
                    totalPaidUSD: new CurrencyAmount(),
                    totalFailedPaymentUSD: new CurrencyAmount(),
                    feesUSD: new CurrencyAmount(),
                    payments: 0
                  };
                  return undefined;
                })
            );
          }
        });
      }
      return accumulator;
    }, [] as Promise<void>[])
  );
  return Object.values(rows);
};
