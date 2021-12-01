import {ICommonEntity, IFundingRequestProposal, IPaidPayment} from 'types';
import {Timestamp} from '@google-cloud/firestore';
import {proposalDb} from '../proposals/database';
import {EVENT_TYPES} from '../event/event';
import {eventsDb} from '../event/database';
import {subscriptionDb} from '../subscriptions/database';
import {paymentDb} from '../circlepay/payments/database';
import {CommonError} from '../util/errors';

/**
 * Creates a 'reports' sub-collection withing a common document.
 * List all subscription payments
 * List all proposal that received funding
 * adds balance, totalPayments, and total
    email, name etc,
    if exists the date of their transitioned to payments
    Possibly more information.
 */

interface FundedProposal {
  proposerId: string;
  proposalId: string;
  recipientId: string;
  proposalDescription: string;
  amount: Record<'USD', number>;
  date: Timestamp;
}

interface CommonReport {
  commonId: string;
  createdAt: Timestamp;
  balance: number;
  fundedProposals: FundedProposal[];
  totalPaymentAmounts: Record<'USD', number>;
  totalFunded: Record<'USD', number>;
  payments: IPaidPayment[];
}

export const createReport = async (common: ICommonEntity): Promise<CommonReport> => {
  const passedFundingProposals = await proposalDb.getMany({
    type: 'fundingRequest',
    fundingState: 'funded',
    commonId: common.id,
    state: 'passed'
  });
  const events =
    passedFundingProposals.length > 0
      ? await eventsDb.getMany({
          type: EVENT_TYPES.FUNDING_REQUEST_EXECUTED,
          objectId: passedFundingProposals.map(({id}) => id)
        })
      : [];

  const fundedProposals: FundedProposal[] = events.reduce(
    (acc: FundedProposal[], event) => {
      const proposal =
        event.objectId &&
        passedFundingProposals.find(
          (proposal) => proposal.id === event.objectId
        );
      if (proposal) {
        acc.push({
          proposalId: event.objectId,
          proposerId: proposal.proposerId,
          proposalDescription: 'proposal.description.title',
          amount: {
            USD: (proposal as IFundingRequestProposal).fundingRequest.amount
          },
          date: Timestamp.now(),
          recipientId: proposal.proposerId
        });
      }
      return acc;
    },
    []
  );

  const subscriptions =
    passedFundingProposals.length > 0
      ? await subscriptionDb.getMany({
          proposalId: passedFundingProposals.map(({id}) => id)
        })
      : [];

  const payments: IPaidPayment[] =
    subscriptions.length > 0
      ? await paymentDb
          .getMany({
            status: 'paid',
            subscriptionId: subscriptions.map(({id}) => id)
          })
          .then((payments) =>
            payments.map((payment) => payment as unknown as IPaidPayment)
          )
      : [];

  return {
    balance: common.balance,
    createdAt: Timestamp.now(),
    fundedProposals,
    totalFunded: {
      USD: fundedProposals.reduce(
        (sum, proposal) => sum + proposal.amount.USD,
        0
      )
    },
    commonId: common.id,
    payments: payments,
    totalPaymentAmounts: {
      USD: payments.reduce((sum, payment) => {
        return sum + payment.amount.amount;
      }, 0)
    }
  };
};
