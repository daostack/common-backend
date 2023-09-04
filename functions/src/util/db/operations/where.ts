import type { DocumentData, Query } from "firebase-admin/firestore";
import { DbOperationConfig, DbOperationType } from "./types";

export async function whereOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined = { type: DbOperationType.NonAtomic },
  query: Query<T>
) {
  if (!config || config.type === DbOperationType.NonAtomic) {
    return query.get();
  } else if (config.type === DbOperationType.Transaction) {
    return config.transaction.get(query);
  } else if (config.type === DbOperationType.Batch) {
    return query.get();
  } else if (config.type === DbOperationType.TransactionManager) {
    return config.manager.query(query);
  } else {
    throw new Error("Operation type not supported");
  }
}
