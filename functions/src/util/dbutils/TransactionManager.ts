import {
  DocumentReference,
  DocumentSnapshot,
  PartialWithFieldValue,
  Precondition,
  Query,
  QuerySnapshot,
  ReadOptions,
  SetOptions,
  Timestamp,
  Transaction,
  UpdateData,
  WithFieldValue,
} from "firebase-admin/firestore";
import { merge } from "lodash";
import { db } from "..";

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

/** batches db writes to occur after all reads were done */
export class TransactionManager {
  /** an array of all the  */
  private mutations: Map<string, Mutation[]> = new Map();

  constructor(readonly transaction: Transaction) {}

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
  private getCumMutationOf(id: string) {
    const mutations = this.mutations.get(id);
    if (!mutations) return {};

    /** merge all mutations data */
    const obj = mutations.reduce((_obj, mut) => {
      switch (mut.type) {
        case MutationType.create:
        case MutationType.set:
        case MutationType.update:
          merge(_obj, mut.data);
          break;

        case MutationType.delete:
          return {};
      }

      return _obj;
    }, {});

    return obj;
  }

  async mutate<D>(documentRef: DocumentReference<any>, mutation: Mutation<D>) {
    const current = this.mutations.get(documentRef.id) || [];
    current.push(mutation);
    return this.mutations.set(documentRef.id, current);
  }

  async get<T>(
    documentRef: DocumentReference<T>
  ): Promise<DocumentSnapshot<T>> {
    const cached = this.getCumMutationOf(documentRef.id);
    const onFirestore = await this.transaction.get(documentRef);
    const mergedData = merge(onFirestore.data(), cached);

    return {
      id: documentRef.id,
      ref: documentRef,
      exists: cached !== undefined || onFirestore.exists,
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

  /** queries cannot be cached, so the always hit firestore. This
   * method 'query', different from 'get' must be used to query
   */
  query<T>(query: Query<T>): Promise<QuerySnapshot<T>> {
    return this.transaction.get(query);
  }

  getAll(
    documentRefsOrReadOptions: DocumentReference<any> | ReadOptions
  ): Promise<Array<DocumentSnapshot<any>>> {
    return this.transaction.getAll(documentRefsOrReadOptions);
  }

  create(documentRef: DocumentReference<any>, data: WithFieldValue<any>): void {
    this.mutate(documentRef, {
      type: MutationType.create,
      documentRef,
      data,
    });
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
  }

  applyWrites() {
    /** apply all writes of different element concurrently */

    this.mutations.forEach((mutations) => {
      /** apply writes of one element sequentially */
      for (const mut of mutations) {
        switch (mut.type) {
          case MutationType.create:
            this.transaction.create(mut.documentRef, mut.data);
            break;

          case MutationType.set:
            mut.options
              ? this.transaction.set(mut.documentRef, mut.data, mut.options)
              : this.transaction.set(mut.documentRef, mut.data);
            break;

          case MutationType.update:
            mut.precondition
              ? this.transaction.update(
                  mut.documentRef,
                  mut.data,
                  mut.precondition
                )
              : this.transaction.update(mut.documentRef, mut.data);
            break;

          case MutationType.delete:
            mut.precondition
              ? this.transaction.delete(mut.documentRef, mut.precondition)
              : this.transaction.delete(mut.documentRef);
            break;
        }
      }
    });
  }
}

/** Some functions must receive a manager, some others don't */
export type MayHandleWithTransactionManager<P, R> = (
  payload: P,
  manager?: TransactionManager,
  authUserId?: string
) => Promise<R>;

export type HandleWithTransactionManager<P, R> = (
  payload: P,
  manager: TransactionManager,
  authUserId?: string
) => Promise<R>;

export enum ManagerModes {
  /** batch all writes until after the function call */
  BATCH = "BATCH",
  /** snapshot reads at function start and batch all writes until after the function call */
  TRANSACTION = "TRANSACTION",
}

export interface ManagerConfig {
  mode: ManagerModes;
}

/** a wrapper of TransactionManager to instantiate and applyWrites automatically */
export const runWithTransactionManager = <P, R>(
  func: HandleWithTransactionManager<P, R>,
  payload: P,
  authUserId?: string,
  config: ManagerConfig = { mode: ManagerModes.TRANSACTION }
): Promise<R> => {
  switch (config.mode) {
    case ManagerModes.TRANSACTION:
      return db.runTransaction(async (transaction) => {
        const manager = new TransactionManager(transaction);

        const result = await func(payload, manager, authUserId);
        manager.applyWrites();

        return result;
      });

    case ManagerModes.BATCH:
      throw Error("TO BE DONE");
  }

  throw new Error(`Unexpected mode`);
};
