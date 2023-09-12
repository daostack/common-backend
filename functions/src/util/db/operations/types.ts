import type { WriteBatch, Transaction } from "firebase-admin/firestore";
import { TransactionManager } from "../transactionManager";

export enum DbOperationType {
  NonAtomic = "non-atomic",
  Transaction = "transaction",
  Batch = "batch",
  TransactionManager = "transaction-manager",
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

export type TransactionManagerOperationConfig = {
  type: DbOperationType.TransactionManager;
  manager: TransactionManager;
};

export type DbOperationConfig =
  | NonAtomicOperationConfig
  | TransactionOperationConfig
  | BatchOperationConfig
  | TransactionManagerOperationConfig;

export type AnyTransactionOperationConfig =
  | TransactionOperationConfig
  | TransactionManagerOperationConfig;
