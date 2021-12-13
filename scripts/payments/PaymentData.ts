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
  CreateUserRef,
  MapCollectionSnapshotsToLookup,
} from '../firebase';
import {PaymentData} from '../types';

export const updateRows = <T>(
  rows: PaymentData[],
  getDocRef: (
    row: PaymentData
  ) => admin.firestore.DocumentReference<T> | undefined,
  update: (row: PaymentData, items: Record<string, T>) => void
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

export const updateRowsWithSubscription = (rows: PaymentData[]): Promise<void> =>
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

export const updateRowsWithCommons = (rows: PaymentData[]): Promise<void> =>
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

export const updateRowsWithProposals = (rows: PaymentData[]): Promise<void> =>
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

export const updateRowsWithPayerIdentity = (
  rows: PaymentData[]
): Promise<void> =>
  updateRows<IUser>(
    rows,
    (row) =>
      row.payment.userId ? CreateUserRef(row.payment.userId) : undefined,
    (row, items) => {
      if (row.payment.userId) {
        row.user = items[row.payment.userId];
      }
    }
  );
