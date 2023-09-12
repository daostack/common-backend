import type {
  DocumentData,
  DocumentReference,
  Precondition,
} from "firebase-admin/firestore";
import { DbOperationConfig, DbOperationType } from "./types";

export async function deleteOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined = { type: DbOperationType.NonAtomic },
  ref: DocumentReference<T>,
  precondition?: Precondition
) {
  if (!config || config.type === DbOperationType.NonAtomic) {
    return ref.delete(precondition);
  } else if (config.type === DbOperationType.Transaction) {
    return config.transaction.delete(ref, precondition);
  } else if (config.type === DbOperationType.Batch) {
    return config.batch.delete(ref, precondition);
  } else if (config.type === DbOperationType.TransactionManager) {
    return config.manager.delete(ref, precondition);
  } else {
    throw new Error("Operation type not supported");
  }
}
