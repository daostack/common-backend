import type {
  WriteBatch,
  Transaction,
  DocumentData,
  DocumentReference,
  WriteResult,
  Precondition,
  UpdateData,
} from "firebase-admin/firestore";
import {
  BatchOperationConfig,
  DbOperationConfig,
  DbOperationType,
  NonAtomicOperationConfig,
  TransactionOperationConfig,
} from "./types";

export async function updateOperation<T extends DocumentData>(
  config: NonAtomicOperationConfig | undefined,
  ref: DocumentReference<T>,
  data: UpdateData<T>,
  precondition?: Precondition
): Promise<WriteResult>;
export async function updateOperation<T extends DocumentData>(
  config: BatchOperationConfig,
  ref: DocumentReference<T>,
  data: UpdateData<T>,
  precondition?: Precondition
): Promise<WriteBatch>;
export async function updateOperation<T extends DocumentData>(
  config: TransactionOperationConfig,
  ref: DocumentReference<T>,
  data: UpdateData<T>,
  precondition?: Precondition
): Promise<Transaction>;
export async function updateOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined,
  ref: DocumentReference<T>,
  data: UpdateData<T>,
  precondition?: Precondition
): Promise<WriteResult | WriteBatch | Transaction>;
export async function updateOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined = { type: DbOperationType.NonAtomic },
  ref: DocumentReference<T>,
  data: UpdateData<T>,
  precondition?: Precondition
) {
  if (!config || config.type === DbOperationType.NonAtomic) {
    return ref.update(data, precondition);
  } else if (config.type === DbOperationType.Transaction) {
    return config.transaction.update(ref, data, precondition);
  } else if (config.type === DbOperationType.Batch) {
    return config.batch.update(ref, data, precondition);
  } else if (config.type === DbOperationType.TransactionManager) {
    return config.manager.update(ref, data, precondition);
  } else {
    throw new Error("Operation type not supported");
  }
}
