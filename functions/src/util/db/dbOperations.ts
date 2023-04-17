import type {
  WriteBatch,
  Transaction,
  DocumentData,
  DocumentReference,
  WithFieldValue,
  WriteResult,
  SetOptions,
  Precondition,
  UpdateData,
} from "firebase-admin/firestore";

type NonAtomicOperationConfig = {
  type: "non-atomic";
};

type TransactionOperationConfig = {
  type: "transaction";
  transaction: Transaction;
};

type BatchOperationConfig = {
  type: "batch";
  batch: WriteBatch;
};

export type DbOperationConfig =
  | NonAtomicOperationConfig
  | TransactionOperationConfig
  | BatchOperationConfig;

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
  config: DbOperationConfig | undefined = { type: "non-atomic" },
  ref: DocumentReference<T>,
  data: WithFieldValue<T>,
  options?: SetOptions
) {
  if (!config || config.type === "non-atomic") {
    return options ? ref.set(data, options) : ref.set(data);
  } else if (config.type === "batch") {
    return options
      ? config.batch.set(ref, data, options)
      : config.batch.set(ref, data);
  } else if (config.type === "transaction") {
    return options
      ? config.transaction.set(ref, data, options)
      : config.transaction.set(ref, data);
  } else {
    throw new Error("Operation type not supported");
  }
}

export type RWOperationConfig = NonAtomicOperationConfig | TransactionOperationConfig;

export async function getOperation<T extends DocumentData>(
  config: RWOperationConfig | undefined = { type: "non-atomic" },
  ref: DocumentReference<T>,
) {
  if (!config || config.type === "non-atomic") {
    return ref.get();
  } else if (config.type === "transaction") {
    return config.transaction.get(ref)
  } else {
    throw new Error("Operation type not supported");
  }
}

export async function deleteOperation<T extends DocumentData>(
  config: NonAtomicOperationConfig | undefined,
  ref: DocumentReference<T>,
  precondition?: Precondition
): Promise<WriteResult>;
export async function deleteOperation<T extends DocumentData>(
  config: BatchOperationConfig,
  ref: DocumentReference<T>,
  precondition?: Precondition
): Promise<WriteBatch>;
export async function deleteOperation<T extends DocumentData>(
  config: TransactionOperationConfig,
  ref: DocumentReference<T>,
  precondition?: Precondition
): Promise<Transaction>;
export async function deleteOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined,
  ref: DocumentReference<T>,
  precondition?: Precondition
): Promise<WriteResult | WriteBatch | Transaction>;
export async function deleteOperation<T extends DocumentData>(
  config: DbOperationConfig | undefined = { type: "non-atomic" },
  ref: DocumentReference<T>,
  precondition?: Precondition
) {
  if (!config || config.type === "non-atomic") {
    return ref.delete(precondition);
  } else if (config.type === "transaction") {
    return config.transaction.delete(ref, precondition)
  } else if (config.type === "batch") {
    return config.batch.delete(ref, precondition);
  } else {
    throw new Error("Operation type not supported");
  }
}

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
  config: DbOperationConfig | undefined = { type: "non-atomic" },
  ref: DocumentReference<T>,
  data: UpdateData<T>,
  precondition?: Precondition
) {
  if (!config || config.type === "non-atomic") {
    return ref.update(data, precondition);
  } else if (config.type === "transaction") {
    return config.transaction.update(ref, data, precondition)
  } else if (config.type === "batch") {
    return config.batch.update(ref, data, precondition);
  } else {
    throw new Error("Operation type not supported");
  }
}

