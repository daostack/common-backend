/* eslint-disable no-console */
import admin from 'firebase-admin';
import {
  ICommon,
  IProposal,
  ISubscription,
  IUser
} from '../../functions/src/shared/interfaces';
import serviceAccount from './ServiceAccount.json';

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  databaseURL: 'https://common-daostack.firebaseio.com'
});

export default admin;

export interface TimestampJSON {
  _seconds: number;
  _nanoseconds: number;
}

export const MapToCollection =
  <T, U = T>(convert?: (item: T) => U) =>
  (snapshots: admin.firestore.QuerySnapshot<U | T>): U[] =>
    snapshots.docs.map((doc) =>
      convert ? convert(doc.data() as T) : (doc.data() as U)
    );

export const MapCollectionSnapshotsToLookup =
  <T, U = T>(convert?: (item: T) => U) =>
  (snapshots: admin.firestore.DocumentSnapshot[]): Record<string, U> =>
    snapshots.reduce((acc, snapshot) => {
      acc[snapshot.id] = convert
        ? convert(snapshot.data() as T)
        : (snapshot.data() as U);
      return acc;
    }, {} as Record<string, U>);

export const timestampToDateNumber = (
  timestamp: admin.firestore.Timestamp | TimestampJSON
): number => {
  return (
    'toDate' in timestamp
      ? timestamp
      : new admin.firestore.Timestamp(
          timestamp._seconds,
          timestamp._nanoseconds
        )
  )
    .toDate()
    .getUTCDate();
};

export const timestampToDateString = (
  timestamp: admin.firestore.Timestamp | TimestampJSON
): string => {
  return (
    'toDate' in timestamp
      ? timestamp
      : new admin.firestore.Timestamp(
          timestamp._seconds,
          timestamp._nanoseconds
        )
  )
    .toDate()
    .toDateString();
};

type Collection = 'daos' | 'proposals' | 'subscriptions' | 'users';

const CreateCollectionRefById =
  <T>(collection: Collection) =>
  (id: string): admin.firestore.DocumentReference<T> =>
    admin
      .firestore()
      .doc(`${collection}/${id}`) as admin.firestore.DocumentReference<T>;

export const CreateCommonRef = CreateCollectionRefById<ICommon>('daos');
export const CreateSubscriptionRef = CreateCollectionRefById<ISubscription>('subscriptions');
export const CreateProposalRef = CreateCollectionRefById<IProposal>('proposals');
export const CreateUserRef = CreateCollectionRefById<IUser>('users');
