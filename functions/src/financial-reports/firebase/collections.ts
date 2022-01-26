import admin from 'firebase-admin';
import {
  Collection,
  CollectionRecord,
  CollectionReference,
  DocumentReference,
  DocumentSnapshot,
  QueryDocumentSnapshot,
  QuerySnapshot,
  Query
} from './types';

const db = admin.firestore();
export const CreateCollectionRefById =
  <T extends Collection>(collection: T) =>
  (id?: string): DocumentReference<T> | undefined =>
    id && (db.doc(`${collection}/${id}`) as DocumentReference<T>);

export const CreateCommonRef = CreateCollectionRefById('daos');
export const CreateSubscriptionRef = CreateCollectionRefById('subscriptions');
export const CreateProposalRef = CreateCollectionRefById('proposals');
export const CreateUserRef = CreateCollectionRefById('users');
export const CreatePaymentsRef = CreateCollectionRefById('payments');

/**
 *
 * @param convert optional async function that transforms the first type to the second, it is async to allow using apis like yup
 * @returns
 */

export const MapToCollection =
  <T extends Collection, U = CollectionRecord<T>>(
    convert?: (item: QueryDocumentSnapshot<T>) => Promise<U>
  ) =>
  (snapshots: QuerySnapshot<T>): Promise<U[]> =>
    Promise.all(
      snapshots.docs.map(async (doc) =>
        convert ? await convert(doc) : (doc.data() as U)
      )
    );

export const MapCollectionSnapshotsToLookup =
  <T extends Collection, U = CollectionRecord<T>>(
    convert?: (item: DocumentSnapshot<T>) => U
  ) =>
  (snapshots: DocumentSnapshot<T>[]): Record<string, U> =>
    snapshots.reduce((acc, snapshot) => {
      acc[snapshot.id] = convert
        ? convert(snapshot as DocumentSnapshot<T>)
        : (snapshot.data() as unknown as U);
      return acc;
    }, {} as Record<string, U>);

export const queryAllCollectionDocuments = <T extends Collection>(
  collection: T
) => {
  return db.collection(collection) as CollectionReference<T>;
};

export type BatchProcessFn<T extends Collection, U = CollectionRecord<T>> = (
  snap: QuerySnapshot<T>
) => Promise<U[]>;

const defaultProcess = async <T extends Collection>(
  snapshots: QuerySnapshot<T>
) => snapshots.docs.map((docSnap) => docSnap.data());

export async function batchProcess<
  T extends Collection,
  U = CollectionRecord<T>
>(
  query: Query<T>,
  process: BatchProcessFn<T, U>,
  limit: number,
  info?: string
) {
  const items: U[] = [];
  let startAfter: QueryDocumentSnapshot<T> | undefined;
  let count = 0;
  let batch = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = (await (startAfter
      ? query.startAfter(startAfter).limit(limit)
      : query.limit(limit)
    ).get()) as QuerySnapshot<T>;

    // eslint-disable-next-line no-console
    console.log(`Batch: ${batch}`);
    // eslint-disable-next-line no-await-in-loop
    items.push(...(await process(snapshot)));
    count += snapshot.size;
    if (snapshot.docs.length !== limit) {
      break;
    } else {
      startAfter = snapshot.docs[
        snapshot.docs.length - 1
      ] as QueryDocumentSnapshot<T>;
      batch += 1;
    }
  }
  // eslint-disable-next-line no-console
  console.log(
    `Total ${info || 'objects'} processed: ${count}, ${batch} batches`
  );

  return items;
}

export const getAllCollectionDocuments = async <
  T extends Collection,
  U = CollectionRecord<T>
>(
  collection: T,
  process?: BatchProcessFn<T, U>
) =>
  batchProcess<T, U>(
    queryAllCollectionDocuments<T>(collection),
    (process && process) || defaultProcess,
    1000,
    collection
  );

export const getAllDocReferences = async <T extends Collection>(
  items: DocumentReference<T>[]
) =>
  admin
    .firestore()
    .getAll(...items)
    .then(MapCollectionSnapshotsToLookup<T>());
