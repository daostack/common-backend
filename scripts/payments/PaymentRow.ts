import {
  ICommon,
  IProposal,
  ISubscription,
  IUser
} from '../../functions/src/shared/interfaces';
import admin, {
  CreateCommonRef,
  CreateProposalRef,
  CreateSubscriptionRef,
  MapCollectionSnapshotsToLookup,
  timestampToDateNumber
} from '../firebase';
import {PaymentRow} from '../types';

export const updateRows = <T>(
  rows: PaymentRow[],
  getDocRef: (
    row: PaymentRow
  ) => admin.firestore.DocumentReference<T> | undefined,
  update: (row: PaymentRow, items: Record<string, T>) => void
): Promise<void> =>
  admin
    .firestore()
    .getAll(
      ...rows.reduce((acc, row) => {
        const doc = getDocRef(row);
        if (doc && !(doc.id in acc)) {
          acc.push(doc);
        }
        return acc;
      }, [] as admin.firestore.DocumentReference<T>[])
    )
    .then(MapCollectionSnapshotsToLookup<T>())
    .then((items) => {
      rows.forEach((row) => {
        update(row, items);
      });
      return;
    });

// eslint-disable-next-line @typescript-eslint/ban-types
export type CSVObject = Object;

export const rowToCSVObject = (row: PaymentRow): CSVObject => {
  const formatProposal = (proposal: IProposal) => {
    return {
      proposal: proposal.description
    };
  };
  const formatCommon = (common: ICommon) => {
    return {
      common: common.name
    };
  };
  const formatUser = (user: IUser) => {
    return {
      user: user.displayName || `${user.firstName} ${user.lastName}`,
      email: user.email
    };
  };
  const {payment} = row;
  return {
    paymentId: payment.id,
    paymentStatus: payment.status,
    createdAt: timestampToDateNumber(payment.createdAt),
    amount: payment.amount.amount,
    fees: payment.fees.amount,
    proposalId: payment.proposalId,
    ...(row.proposal && formatProposal(row.proposal)),
    ...(row.common && formatCommon(row.common)),
    ...(row.user && formatUser(row.user)),
    updatedAt: timestampToDateNumber(payment.updatedAt)
  };
};

export const updateRowsWithSubscription = (rows: PaymentRow[]): Promise<void> =>
  updateRows<ISubscription>(
    rows,
    (row) =>
      row.payment.subscriptionId
        ? CreateSubscriptionRef(row.payment.subscriptionId)
        : undefined,
    (row, items) => {
      if (row.payment.subscriptionId) {
        row.subscription = items[row.payment.subscriptionId];
      }
    }
  );

export const updateRowsWithCommons = (rows: PaymentRow[]): Promise<void> =>
  updateRows<ICommon>(
    rows,
    (row) =>
      row.payment.commonId ? CreateCommonRef(row.payment.commonId) : undefined,
    (row, items) => {
      if (row.payment.commonId) {
        row.common = items[row.payment.commonId];
      }
    }
  );

export const updateRowsWithProposals = (rows: PaymentRow[]): Promise<void> =>
  updateRows<IProposal>(
    rows,
    (row) =>
      row.payment.proposalId
        ? CreateProposalRef(row.payment.proposalId)
        : undefined,
    (row, items) => {
      if (row.payment.proposalId) {
        row.proposal = items[row.payment.proposalId];
      }
    }
  );
