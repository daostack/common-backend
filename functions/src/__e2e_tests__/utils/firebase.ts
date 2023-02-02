import {
  FirestoreDataConverter,
  DocumentSnapshot,
  WithFieldValue,
  DocumentData,
  getFirestore,
  QuerySnapshot,
} from "firebase-admin/firestore";

import "../../settings";

export const firestoreDataConverter = <T>(): FirestoreDataConverter<T> => ({
  toFirestore: (data: WithFieldValue<T>): DocumentData => data as DocumentData,
  fromFirestore: (snapshot) => snapshot.data() as T,
});

export function transformFirebaseDataSingle<T>(data: DocumentSnapshot) {
  return data.data() as T;
}

export function transformFirebaseDataList<T>(data: QuerySnapshot) {
  return data.docs.map((d) => {
    return { id: d.id, ...d.data() };
  }) as unknown as T[];
}

export const getCollection = (collection: string) => {
  const db = getFirestore();
  return db.collection(collection);
};

export const getDoc = async <T>(collection: string, id: string): Promise<T> => {
  const converter = firestoreDataConverter<TexImageSource>();

  const snapshot = await getCollection(collection)
    .withConverter(converter)
    .doc(id)
    .get();

  const doc = await transformFirebaseDataSingle<T>(snapshot);
  return doc;
};
