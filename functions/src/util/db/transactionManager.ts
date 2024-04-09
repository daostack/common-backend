import {
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  PartialWithFieldValue,
  Precondition,
  Query,
  QueryDocumentSnapshot,
  QuerySnapshot,
  ReadOnlyTransactionOptions,
  ReadWriteTransactionOptions,
  SetOptions,
  Timestamp,
  Transaction,
  UpdateData,
  WithFieldValue,
  WriteBatch,
} from "firebase-admin/firestore";
import { merge } from "lodash";
import { db } from "../../settings";
// eslint-disable-next-line import/no-internal-modules
import { QueryOptions } from "@google-cloud/firestore/build/src/reference";

export interface TransactionCreate<T = any> {
  documentRef: DocumentReference<T>;
  data: WithFieldValue<T>;
}

export interface TransactionSet<T = any> {
  documentRef: DocumentReference<T>;
  data: PartialWithFieldValue<T>;
  options?: SetOptions;
}

export interface TransactionUpdate<T = any> {
  documentRef: DocumentReference<T>;
  data: UpdateData<T>;
  precondition?: Precondition;
}

export interface TransactionDelete<T = any> {
  documentRef: DocumentReference<T>;
  precondition?: Precondition;
}
enum MutationType {
  create = "CREATE",
  set = "SET",
  update = "UPDATE",
  delete = "DELETE",
}

export interface Mutation<T = any, D = any> {
  type: MutationType;
  documentRef: DocumentReference<T>;
  data?: D;
  options?: SetOptions;
  precondition?: Precondition;
}

const DeletedDoc = Symbol("DeletedDoc");
/**
 * An interface that is common to the Transaction and WriteBatch types
 * in firestore
 */
export interface Mutator {
  create<T>(documentRef: DocumentReference<T>, data: WithFieldValue<T>): void;
  set<T>(
    documentRef: DocumentReference<T>,
    data: PartialWithFieldValue<T>,
    options: SetOptions
  ): void;
  set<T>(documentRef: DocumentReference<T>, data: WithFieldValue<T>): void;
  update<T>(
    documentRef: DocumentReference<T>,
    data: UpdateData<T>,
    precondition?: Precondition
  ): void;
  delete(
    documentRef: DocumentReference<any>,
    precondition?: Precondition
  ): void;
}

/** batches db writes to occur after all reads were done */
export class TransactionManager {
  /** an array of all the  */
  private mutations: Map<string, Mutation[]> = new Map();
  private readCache: Map<string, any> = new Map();
  public readonly transaction?: Transaction;
  private mode: "transaction" | "batch";

  constructor({
    transaction,
    mode = "transaction",
  }: {
    transaction?: Transaction;
    mode?: "transaction" | "batch";
  }) {
    this.mode = mode;
    if (mode === "transaction") {
      if (!transaction) {
        throw new Error("Either transaction or batch mode need to be defined");
      }
      this.transaction = transaction;
    }
  }

  now() {
    return new Timestamp(Math.round(Date.now() / 1000), 0);
  }

  /**
   * Created and modified documents are hot cached by the manager to
   * allow for reads after they have been created/modified
   *
   * The cached object overwrites the properties of the object in firestore. The final result
   * of get will be an object with all the properties
   */
  private getCumMutationOf(path: string): {
    result: Record<string, any> | typeof DeletedDoc | undefined;
    wasDeleted: boolean;
  } {
    const mutations = this.mutations.get(path);
    if (!mutations)
      return {
        result: undefined,
        wasDeleted: false,
      };

    let wasDeleted = false;
    /** merge all mutations data */
    const obj = mutations.reduce<
      typeof DeletedDoc | Record<string, any> | undefined
    >((_obj, mut) => {
      switch (mut.type) {
        case MutationType.create:
        case MutationType.update:
          if (_obj === DeletedDoc) {
            _obj = {};
          }
          merge(_obj, mut.data);
          break;
        case MutationType.set:
          if (_obj === DeletedDoc) {
            _obj = {};
          }
          if (mut.options && "merge" in mut.options && mut.options.merge) {
            merge(_obj, mut.data);
          } else {
            _obj = mut.data;
          }
          break;
        case MutationType.delete:
          wasDeleted = true;
          return DeletedDoc;
      }

      return _obj;
    }, undefined);

    return {
      result: obj,
      wasDeleted,
    };
  }

  private async getAllMutationsForQuery<T = DocumentData>(
    query: Query<T>
  ): Promise<QuerySnapshot<T>> {
    let docs: Array<QueryDocumentSnapshot<T>> = [];
    const options = (query as any)["_queryOptions"] as QueryOptions<T>;
    if (options.allDescendants && options.parentPath.size !== 0) {
      // pass
    } else {
      const paths = Array.from(this.mutations.keys());
      await Promise.all(
        paths.map(async (path) => {
          let isTarget = false;
          if (options.allDescendants) {
            const collections = path.split("/").filter((id, index) => {
              return index % 2 === 0;
            });
            isTarget = collections.includes(options.collectionId);
          } else {
            const queryPath = [
              options.parentPath.relativeName,
              options.collectionId,
            ]
              .filter(Boolean)
              .join("/");
            const collectionPath = path.split("/").slice(0, -1).join("/");
            isTarget = queryPath === collectionPath;
          }
          if (!isTarget) return [];

          const ref = db.doc(path) as DocumentReference<T>;
          const doc = await this.get(ref);
          if (!doc.exists) return [];
          const queryDoc: QueryDocumentSnapshot<T> = {
            ...doc,
            data: () => doc.data() as any,
            get: (arg) => doc.get(arg),
            isEqual: (other) => doc.isEqual(other),
            createTime: this.now(),
            updateTime: this.now(),
          };
          docs.push(queryDoc);
        })
      );
    }
    return {
      query,
      docs,
      size: docs.length,
      empty: docs.length === 0,
      readTime: this.now(),
      docChanges: () => {
        throw new Error("not implemented");
      },
      forEach: () => {
        throw new Error("not implemented");
      },
      isEqual: () => {
        throw new Error("not implemented");
      },
    };
  }

  async mutate<D>(documentRef: DocumentReference<any>, mutation: Mutation<D>) {
    const current = this.mutations.get(documentRef.path) || [];
    current.push(mutation);
    return this.mutations.set(documentRef.path, current);
  }

  async get<T>(
    documentRef: DocumentReference<T>
  ): Promise<DocumentSnapshot<T>> {
    const docMutations = this.getCumMutationOf(documentRef.path);
    let onFirestore: {
      exists: boolean;
      data: () => T | undefined;
    };
    if (this.readCache.has(documentRef.path)) {
      const data = this.readCache.get(documentRef.path);
      onFirestore = {
        exists: data !== undefined,
        data: () => data,
      };
    } else {
      onFirestore = this.transaction
        ? await this.transaction.get(documentRef)
        : await documentRef.get();
      this.readCache.set(documentRef.path, onFirestore.data());
    }

    let mergedData: T | undefined;
    let exists: boolean;
    if (docMutations.result === DeletedDoc) {
      exists = false;
      mergedData = undefined;
    } else if (docMutations.result !== undefined && docMutations.wasDeleted) {
      exists = true;
      mergedData = docMutations.result as unknown as T;
    } else if (docMutations.result !== undefined && !docMutations.wasDeleted) {
      exists = true;
      mergedData = merge(onFirestore.data(), docMutations.result);
    } else {
      exists = onFirestore.exists;
      mergedData = onFirestore.data();
    }

    return {
      id: documentRef.id,
      ref: documentRef,
      exists,
      readTime: this.now(),
      data: () => mergedData,
      get: () => {
        throw new Error("not implemented");
      },
      isEqual: () => {
        throw new Error("not implemented");
      },
    };
  }

  async query<T>(query: Query<T>): Promise<QuerySnapshot<T>> {
    const [onFirestore, mutationsForQuery] = await Promise.all([
      this.transaction ? this.transaction.get(query) : query.get(),
      this.getAllMutationsForQuery(query),
    ]);

    if (mutationsForQuery.size > 0) {
      logger.warn(
        `Mutated documents are not supported in transaction manager queries`
      );
    }

    return onFirestore;
  }

  create(documentRef: DocumentReference<any>, data: WithFieldValue<any>): void {
    this.mutate(documentRef, {
      type: MutationType.create,
      documentRef,
      data,
    });
    if (this.readCache.has(documentRef.path)) {
      this.readCache.delete(documentRef.path);
    }
  }

  set(
    documentRef: DocumentReference<any>,
    data: PartialWithFieldValue<any>,
    options?: SetOptions
  ): void {
    this.mutate(documentRef, {
      type: MutationType.set,
      documentRef,
      data,
      options,
    });
    if (this.readCache.has(documentRef.path)) {
      this.readCache.delete(documentRef.path);
    }
  }

  update(
    documentRef: DocumentReference<any>,
    data: UpdateData<any>,
    precondition?: Precondition
  ): void {
    this.mutate(documentRef, {
      type: MutationType.update,
      documentRef,
      data,
      precondition,
    });
    if (this.readCache.has(documentRef.path)) {
      this.readCache.delete(documentRef.path);
    }
  }

  delete(
    documentRef: DocumentReference<any>,
    precondition?: Precondition
  ): void {
    this.mutate(documentRef, {
      type: MutationType.delete,
      documentRef,
      precondition,
    });
    if (this.readCache.has(documentRef.path)) {
      this.readCache.delete(documentRef.path);
    }
  }

  async applyWrites(): Promise<void> {
    let mutator: Mutator;
    if (this.mode === "transaction") {
      if (!this.transaction) {
        throw new Error("Transaction is not defined");
      }
      mutator = this.transaction;
    } else if (this.mode === "batch") {
      mutator = db.batch();
    } else {
      throw new Error("Invalid mode");
    }

    let mutationCount = 0;
    /** apply all writes of different element concurrently */
    for (const mutations of this.mutations.values()) {
      /** apply writes of one element sequentially */
      for (const mut of mutations) {
        mutationCount++;
        if (mutationCount % 500 === 0) {
          if (this.mode === "batch") {
            await (mutator as WriteBatch).commit();
            mutator = db.batch();
          }
        }
        switch (mut.type) {
          case MutationType.create:
            mutator.create(mut.documentRef, mut.data);
            break;

          case MutationType.set:
            mut.options
              ? mutator.set(mut.documentRef, mut.data, mut.options)
              : mutator.set(mut.documentRef, mut.data);
            break;

          case MutationType.update:
            mut.precondition
              ? mutator.update(mut.documentRef, mut.data, mut.precondition)
              : mutator.update(mut.documentRef, mut.data);
            break;

          case MutationType.delete:
            mut.precondition
              ? mutator.delete(mut.documentRef, mut.precondition)
              : mutator.delete(mut.documentRef);
            break;
        }
      }
    }

    if (this.mode === "batch") {
      await (mutator as WriteBatch).commit();
    }
  }
}

export async function runManagerTransaction<T>(
  updateFunction: (transactionManager: TransactionManager) => Promise<T>,
  transactionOptions?: ReadWriteTransactionOptions | ReadOnlyTransactionOptions
): Promise<T> {
  return db.runTransaction(async (transaction) => {
    const manager = new TransactionManager({ transaction });
    const result = await updateFunction(manager);
    await manager.applyWrites();
    return result;
  }, transactionOptions);
}

export async function runManagerTransactionBatch<T>(
  updateFunction: (transactionManager: TransactionManager) => Promise<T>
): Promise<T> {
  const manager = new TransactionManager({ mode: "batch" });
  const result = await updateFunction(manager);
  await manager.applyWrites();
  return result;
}
