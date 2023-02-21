import {
  FirestoreDataConverter,
  DocumentSnapshot,
  WithFieldValue,
  DocumentData,
  getFirestore,
  QuerySnapshot,
} from "firebase-admin/firestore";

import "../../settings";

export enum Collection {
  Governance = "governance",
  Cards = "cards",
  Proposals = "proposals",
  Discussion = "discussion",
  Users = "users",
  Daos = "daos",
  DiscussionMessage = "discussionMessage",
  Payments = "payments",
  Subscriptions = "subscriptions",
  Supporters = "supporters",
  Notifications = "notification",
  BankAccountDetails = "bankAccountDetails",
}

export enum SubCollections {
  Members = "members",
  Votes = "votes",
  CommonFeed = "commonFeed",
}

export const firestoreDataConverter = <T>(): FirestoreDataConverter<T> => ({
  toFirestore: (data: WithFieldValue<T>): DocumentData => data as DocumentData,
  fromFirestore: (snapshot) => snapshot.data() as T,
});

export function transformFirebaseDataSingle<T>(data: DocumentSnapshot<T>) {
  return data.data();
}

export function transformFirebaseDataList<T>(data: QuerySnapshot) {
  return data.docs.map((d) => {
    return { id: d.id, ...d.data() };
  }) as unknown as T[];
}

export const getCollection = <T>(collection: Collection) => {
  const db = getFirestore();
  const converter = firestoreDataConverter<T>();
  return db.collection(collection).withConverter(converter);
};

export const getSubCollection = <T>(
  collection: Collection,
  docId: string,
  subCollection: SubCollections
) => {
  const db = getFirestore();
  const converter = firestoreDataConverter<T>();
  return db
    .collection(collection)
    .doc(docId)
    .collection(subCollection)
    .withConverter(converter);
};

export const getDoc = async <T>(
  collection: Collection,
  id: string
): Promise<T> => {
  const snapshot = await getCollection<T>(collection).doc(id).get();
  const doc = await transformFirebaseDataSingle<T>(snapshot);
  if (!doc) {
    throw new Error(`Doc not found in Collection ${collection} id: ${id}`)
  }
  return doc;
};
