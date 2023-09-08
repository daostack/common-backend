import type { DocumentData, DocumentReference } from "firebase-admin/firestore";
import { DbOperationConfig, DbOperationType } from "./types";

export async function getOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined = { type: DbOperationType.NonAtomic },
  ref: DocumentReference<T>
) {
  if (!config || config.type === DbOperationType.NonAtomic) {
    return ref.get();
  } else if (config.type === DbOperationType.Transaction) {
    return config.transaction.get(ref);
  } else if (config.type === DbOperationType.Batch) {
    return ref.get();
  } else if (config.type === DbOperationType.TransactionManager) {
    return config.manager.get(ref);
  } else {
    throw new Error("Operation type not supported");
  }
}
