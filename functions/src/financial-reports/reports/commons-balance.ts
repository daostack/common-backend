import {getDollarsFromCents} from '../firebase/utils';
import {CommonPayinsRowObject, Report} from './types';
import {CurrencyAmount} from '../CurrencyAmount';
import {PayinData} from '../payins';

// class Payload implements CommonPayinsRowObject {
//   id: string;
//   name: string;
//   balanceUSD: CurrencyAmount;
//   raisedUSD: CurrencyAmount;
//   totalPaymentsUSD: CurrencyAmount;
//   payments: number;
//   founder: string;
//   founderEmail: string;

//   constructor({
//     id,
//     name,
//     balanceUSD,
//     raisedUSD,
//     totalPaymentsUSD,
//     payments,
//     founder,
//     founderEmail
//   }: CommonPayinsRowObject) {
//     this.id = id;
//     this.name = name;
//     this.balanceUSD = balanceUSD;
//     this.raisedUSD = raisedUSD;
//     this.totalPaymentsUSD = totalPaymentsUSD;
//     this.payments = payments;
//     this.founder = founder;
//     this.founderEmail = founderEmail;
//   }
//   toJSON(key: string) {

//   }
// }

export const commonsBalance = async (
  payments: PayinData[]
): Promise<Report<'commons-balance'>> => {
  const commonPaymentsRowObjectsReducer = (
    data: Record<string, CommonPayinsRowObject>,
    payment: PayinData
  ): Record<string, CommonPayinsRowObject> => {
    const common = payment.common;
    if (common) {
      const key = common.id;
      const csvObject = data[key];
      if (csvObject) {
        if (!payment.failed) {
          csvObject.payments += 1;
          csvObject.totalPaymentsUSD.increment(payment.payIn);
        }
      } else {
        data[key] = {
          id: payment.commonData.commonId,
          name: payment.commonData.common,
          balanceUSD: new CurrencyAmount(
            getDollarsFromCents(payment.common?.balance || 0)
          ),
          raisedUSD: new CurrencyAmount(
            getDollarsFromCents(payment.common?.raised || 0)
          ),
          totalPaymentsUSD: payment.payIn,
          payments: 1,
          founder: payment.founderData.name,
          founderEmail: payment.founderData.founderEmail,
        };
      }
    }
    return data;
  };
  return Object.values(payments.reduce(commonPaymentsRowObjectsReducer, {}));
};
