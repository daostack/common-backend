import type {
  WriteBatch,
  Transaction,
  DocumentData,
  DocumentReference,
  WriteResult,
  WithFieldValue,
  SetOptions,
} from "firebase-admin/firestore";
import {
  BatchOperationConfig,
  DbOperationConfig,
  DbOperationType,
  NonAtomicOperationConfig,
  TransactionOperationConfig,
} from "./types";

export async function setOperation<T extends DocumentData>(
  config: NonAtomicOperationConfig | undefined,
  ref: DocumentReference<T>,
  data: WithFieldValue<T>,
  options?: SetOptions
): Promise<WriteResult>;
export async function setOperation<T extends DocumentData>(
  config: BatchOperationConfig,
  ref: DocumentReference<T>,
  data: WithFieldValue<T>,
  options?: SetOptions
): Promise<WriteBatch>;
export async function setOperation<T extends DocumentData>(
  config: TransactionOperationConfig,
  ref: DocumentReference<T>,
  data: WithFieldValue<T>,
  options?: SetOptions
): Promise<Transaction>;
export async function setOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined,
  ref: DocumentReference<T>,
  data: WithFieldValue<T>,
  options?: SetOptions
): Promise<WriteResult | WriteBatch | Transaction>;
export async function setOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined = { type: DbOperationType.NonAtomic },
  ref: DocumentReference<T>,
  data: WithFieldValue<T>,
  options?: SetOptions
) {
  if (!config || config.type === DbOperationType.NonAtomic) {
    return options ? ref.set(data, options) : ref.set(data);
  } else if (config.type === DbOperationType.Batch) {
    return options
      ? config.batch.set(ref, data, options)
      : config.batch.set(ref, data);
  } else if (config.type === DbOperationType.Transaction) {
    return options
      ? config.transaction.set(ref, data, options)
      : config.transaction.set(ref, data);
  } else if (config.type === DbOperationType.TransactionManager) {
    return options
      ? config.manager.set(ref, data, options)
      : config.manager.set(ref, data);
  } else {
    throw new Error("Operation type not supported");
  }
}
