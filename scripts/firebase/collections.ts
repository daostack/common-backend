import admin from 'firebase-admin';
import {
  ICommon,
  IProposal,
  ISubscription,
  IUser
} from 'interfaces/index';

export type Collection = 'daos' | 'proposals' | 'subscriptions' | 'users';

export const CreateCollectionRefById = <T>(collection: Collection) => (
  id?: string
): admin.firestore.DocumentReference<T> | undefined =>
  id &&
  (admin
    .firestore()
    .doc(`${collection}/${id}`) as admin.firestore.DocumentReference<T>);

export const CreateCommonRef = CreateCollectionRefById<ICommon>('daos');
export const CreateSubscriptionRef = CreateCollectionRefById<ISubscription>(
  'subscriptions'
);
export const CreateProposalRef = CreateCollectionRefById<IProposal>(
  'proposals'
);
export const CreateUserRef = CreateCollectionRefById<IUser>('users');

export const MapToCollection = <T, U = T>(
  convert?: (item: T) => Promise<U>
) => (snapshots: admin.firestore.QuerySnapshot<U | T>): Promise<U[]> =>
  Promise.all(
    snapshots.docs.map(async (doc) =>
      convert ? await convert(doc.data() as T) : (doc.data() as U)
    )
  );

export const MapCollectionSnapshotsToLookup = <T, U = T>(
  convert?: (item: T) => U
) => (snapshots: admin.firestore.DocumentSnapshot[]): Record<string, U> =>
  snapshots.reduce((acc, snapshot) => {
    acc[snapshot.id] = convert
      ? convert(snapshot.data() as T)
      : (snapshot.data() as U);
    return acc;
  }, {} as Record<string, U>);
