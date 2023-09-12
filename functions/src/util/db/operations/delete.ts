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
    return precondition ? ref.delete(precondition) : ref.delete();
  } else if (config.type === DbOperationType.Transaction) {
    return precondition
      ? config.transaction.delete(ref, precondition)
      : config.transaction.delete(ref);
  } else if (config.type === DbOperationType.Batch) {
    return precondition
      ? config.batch.delete(ref, precondition)
      : config.batch.delete(ref);
  } else if (config.type === DbOperationType.TransactionManager) {
    return precondition
      ? config.manager.delete(ref, precondition)
      : config.manager.delete(ref);
  } else {
    throw new Error("Operation type not supported");
  }
}
