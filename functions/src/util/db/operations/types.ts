import type { WriteBatch, Transaction } from 'firebase-admin/firestore';

export enum DbOperationType {
  NonAtomic = 'non-atomic',
  Transaction = 'transaction',
  Batch = 'batch',
}
export type NonAtomicOperationConfig = {
  type: DbOperationType.NonAtomic;
};

export type TransactionOperationConfig = {
  type: DbOperationType.Transaction;
  transaction: Transaction;
};

export type BatchOperationConfig = {
  type: DbOperationType.Batch;
  batch: WriteBatch;
};

export type DbOperationConfig =
  | NonAtomicOperationConfig
  | TransactionOperationConfig
  | BatchOperationConfig;

export type RWOperationConfig =
  | NonAtomicOperationConfig
  | TransactionOperationConfig;
