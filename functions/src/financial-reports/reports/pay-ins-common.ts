import {PayinData} from '../payins';
import {PayinRowObject, Report} from './types';

const createCommonPaymentRowData = (paymentData: PayinData): PayinRowObject => {
  // who, when, type, common, founder
  const {payment} = paymentData;
  const commonId = paymentData.common?.id || '';
  const type = paymentData.payment.type || '';
  const paymentStatus = payment.status;
  const founderData = paymentData.founderData;
  const userData = paymentData.userData;
  // const subscriptionStatus = paymentData.subscription?.status || '';
  // const joinProposalId = paymentData.payment.proposalId;
  // const commonData = paymentData.commonData;

  return {
    date: paymentData.date,
    paymentId: payment.id,
    type,
    amount: paymentData.amountUSD,
    fees: paymentData.feesUSD,
    transactionTotal: paymentData.transactionTotal,
    payIn: paymentData.payIn,
    paymentStatus,
    email: userData.email,
    name: userData.name,
    commonId,
    founder: founderData.name,
    founderEmail: founderData.founderEmail
  };
};

export const payInsCommon = async (
  payments: PayinData[]
): Promise<Report<'pay-ins-common'>> =>
  payments.map(createCommonPaymentRowData);
