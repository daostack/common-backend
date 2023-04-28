import type { DocumentData, DocumentReference, DocumentSnapshot, Query, QuerySnapshot } from 'firebase-admin/firestore';
import { DbOperationConfig, DbOperationType } from './types';


async function getOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined = { type: DbOperationType.NonAtomic },
  ref: DocumentReference<T> 
): Promise<DocumentSnapshot<T>> {
  if (!config || config.type === DbOperationType.NonAtomic) {
    return ref.get();
  } else if (config.type === DbOperationType.Transaction) {
    return config.transaction.get(ref);
  } else if (config.type === DbOperationType.Batch) {
    return ref.get();
  } else {
    throw new Error('Operation type not supported');
  }
}

// TODO: Oveload queryOperation signature should be possible, duplicating code for now... 
async function queryOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined,
  ref: Query<T>
): Promise<QuerySnapshot<T>> {
  if (!config || config.type === DbOperationType.NonAtomic) {
    return ref.get();
  } else if (config.type === DbOperationType.Transaction) {
    return config.transaction.get(ref);
  } else if (config.type === DbOperationType.Batch) {
    return ref.get();
  } else {
    throw new Error('Operation type not supported');
  }
}

export { getOperation, queryOperation }