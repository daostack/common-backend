import {
  ICommon,
  IProposal,
  ISubscription,
  IUser
} from '../../functions/src/shared/interfaces';
import {PERMISSION} from '../../functions/src/shared/enums/PERMISSION';
import admin, {
  CreateCommonRef,
  CreateProposalRef,
  CreateSubscriptionRef,
  CreateUserRef,
  MapCollectionSnapshotsToLookup
} from '../firebase';
import {PaymentData} from '../types';

export const updatePaymentData = <T>(
  payments: PaymentData[],
  getDocRef: (
    row: PaymentData
  ) => admin.firestore.DocumentReference<T> | undefined,
  update: (row: PaymentData, items: Record<string, T>) => void
): Promise<void> =>
  admin
    .firestore()
    .getAll(
      ...payments.reduce((acc, row) => {
        const doc = getDocRef(row);
        if (doc && !(doc.id in acc)) {
          acc.push(doc);
        }
        return acc;
      }, [] as admin.firestore.DocumentReference<T>[])
    )
    .then(MapCollectionSnapshotsToLookup<T>())
    .then((items) => {
      payments.forEach((row) => {
        update(row, items);
      });
      return;
    });

export const updatePaymentsDataWithSubscription = (
  payments: PaymentData[]
): Promise<void> =>
  updatePaymentData<ISubscription>(
    payments,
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

export const _updatePaymentsDataWithCommons = (payments: PaymentData[]): Promise<void> =>
  updatePaymentData<ICommon>(
    payments,
    (row) =>
      row.payment.commonId ? CreateCommonRef(row.payment.commonId) : undefined,
    (row, items) => {
      if (row.payment.commonId) {
        row.common = items[row.payment.commonId];
      }
    }
  );

const findFounderUid = (data: PaymentData) =>
  data.common?.members?.find((member) => member.permission === PERMISSION.founder)
    ?.userId || data.common?.members[0].userId;

const _updatePaymentsDataWithCommonFounder = (
  payments: PaymentData[]
): Promise<void> =>
  updatePaymentData<IUser>(
    payments,
    (row) => {
      const uid = findFounderUid(row);
      return (uid && CreateUserRef(uid)) || undefined;
    },
    (row, items) => {
      const uid = findFounderUid(row);
      if (uid) {
        row.commonFounder = items[uid];
      }
    }
  );

export const updatePaymentsDataWithCommons = async (
  payments: PaymentData[]
): Promise<void> => {
  await _updatePaymentsDataWithCommons(payments);
  await _updatePaymentsDataWithCommonFounder(payments);
};

export const updatePaymentsDataWithProposals = (payments: PaymentData[]): Promise<void> =>
  updatePaymentData<IProposal>(
    payments,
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

export const updatePaymentsDataWithPayerIdentity = (
  payments: PaymentData[]
): Promise<void> =>
  updatePaymentData<IUser>(
    payments,
    (row) =>
      row.payment.userId ? CreateUserRef(row.payment.userId) : undefined,
    (row, items) => {
      if (row.payment.userId) {
        row.user = items[row.payment.userId];
      }
    }
  );
