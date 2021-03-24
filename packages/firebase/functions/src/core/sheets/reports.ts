import { ICommonEntity, IFundingRequestProposal, IJoinRequestProposal } from '@common/types';

import fs from 'fs';
import path from 'path';

import { proposalDb } from '../../proposals/database';
import { paymentDb } from '../../circlepay/payments/database';
import { commonDb } from '../../common/database';
import { IPaymentEntity } from '../../circlepay/payments/types';
import { getPaymentFromCircle } from '../../circlepay/client/getPaymentFromCircle';
import { processCircleFee } from '../../circlepay/payments/helpers/feesHelper';
import { Parser } from 'json2csv';

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const generateCommonPaymentReport = async (common: ICommonEntity) => {
  // Find the common proposals
  const proposals = await proposalDb.getMany({
    commonId: common.id
  });

  const joinProposals = [...proposals]
    .filter(p =>
      (p.type === 'join') &&
      (p.state === 'passed')
    ) as IJoinRequestProposal[];

  // Fetch the join payments
  return (await Promise.all(joinProposals.map(async (p) => {
    const payments = await paymentDb.getMany({
      proposalId: p.id
    });

    return payments.map((payment) => ({
      commonId: common.id,
      proposalId: p.id,

      paymentId: payment.id,
      paymentCircleId: payment.circlePaymentId,

      payment: Math.round(payment.amount?.amount),
      paymentFees: Math.round(payment.fees?.amount)
    }));
  }))).flat();
};

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const generatePaymentReport = async (allPayments: IPaymentEntity[]) => {
  const rows = await Promise.all(allPayments.filter(x => x.proposalId).map((payment) => getPaymentRow(payment)));

  const parser = new Parser();

  fs.writeFileSync(path.join(__dirname, 'payments_export.json'), JSON.stringify(rows));
  fs.writeFileSync(path.join(__dirname, 'payments_export.csv'), parser.parse(rows));

  return rows;
};

const getPaymentRow = async (payment: IPaymentEntity): Promise<any> => {
  try {
    const proposal = await proposalDb.getJoinRequest(payment.proposalId);
    const common = await commonDb.get(proposal.commonId);

    if (payment.fees.amount < 5) {
      try {
        payment.fees = processCircleFee(
          await getPaymentFromCircle(payment.circlePaymentId)
        );
        // eslint-disable-next-line no-empty
      } catch (e) {
      }
    }

    return {
      userId: proposal.proposerId,

      common: common.name,
      commonId: common.id,

      proposalId: proposal.id,
      cardId: payment.source.id,

      paymentId: payment.id,
      paymentCircleId: payment.circlePaymentId,
      paymentType: payment.type,
      paymentAmount: Math.round(payment.amount.amount),
      paymentFees: Math.round(payment.fees?.amount)
    };
  } catch (e) {
    return {
      common: JSON.stringify(payment),
      paymentId: payment.id,
      paymentCircleId: payment.circlePaymentId,
      paymentType: payment.type,
      paymentAmount: payment.amount.amount,
      paymentFees: payment.fees?.amount
    };
  }
};

export const generateCommonsReport = async (commons: ICommonEntity[]) => {
  const rows = await Promise.all(commons.map(async (common) => {
    return {
      name: common.name,
      commonId: common.id,
      balance: common.balance,
      totalRaise: common.raised
    };
  }));

  const parser = new Parser();

  fs.writeFileSync(path.join(__dirname, 'commons_export.json'), JSON.stringify(rows));
  fs.writeFileSync(path.join(__dirname, 'commons_export.csv'), parser.parse(rows));

  return rows;
};

export const generateFundingRequestReport = async (proposals: IFundingRequestProposal[]) => {
  const rows = proposals.map((p) => ({
    proposalId: p.id,
    commonId: p.commonId,
    userId: p.proposerId,
    amount: p.fundingRequest.amount,
    state: p.state
  }));

  const parser = new Parser();

  fs.writeFileSync(path.join(__dirname, 'funding_requests_export.json'), JSON.stringify(rows));
  fs.writeFileSync(path.join(__dirname, 'funding_requests_export.csv'), parser.parse(rows));

  return rows;
};