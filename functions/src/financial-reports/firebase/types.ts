import admin from 'firebase-admin';
import {
  ICommon,
  IProposal,
  ISubscription,
  IUser
} from '../../shared/interfaces/index';
import {IPayment} from './old-interface';

export type ServiceAccount = admin.ServiceAccount;

export type Collection =
  | 'daos'
  | 'proposals'
  | 'subscriptions'
  | 'users'
  | 'payments';

export type CollectionRecord<T extends Collection> = T extends 'subscriptions'
  ? ISubscription
  : T extends 'daos'
  ? ICommon
  : T extends 'payments'
  ? IPayment
  : T extends 'proposals'
  ? IProposal
  : T extends 'users'
  ? IUser
  : undefined;

export type Query<T extends Collection> = T extends 'subscriptions'
  ? admin.firestore.Query<ISubscription>
  : T extends 'daos'
  ? admin.firestore.Query<ICommon>
  : T extends 'payments'
  ? admin.firestore.Query<IPayment>
  : T extends 'proposals'
  ? admin.firestore.Query<IProposal>
  : T extends 'users'
  ? admin.firestore.Query<IUser>
  : undefined;

export type CollectionReference<T extends Collection> =
  T extends 'subscriptions'
    ? admin.firestore.CollectionReference<ISubscription>
    : T extends 'daos'
    ? admin.firestore.CollectionReference<ICommon>
    : T extends 'payments'
    ? admin.firestore.CollectionReference<IPayment>
    : T extends 'proposals'
    ? admin.firestore.CollectionReference<IProposal>
    : T extends 'users'
    ? admin.firestore.CollectionReference<IUser>
    : undefined;

export type DocumentReference<T extends Collection> = T extends 'subscriptions'
  ? admin.firestore.DocumentReference<ISubscription>
  : T extends 'daos'
  ? admin.firestore.DocumentReference<ICommon>
  : T extends 'payments'
  ? admin.firestore.DocumentReference<IPayment>
  : T extends 'proposals'
  ? admin.firestore.DocumentReference<IProposal>
  : T extends 'users'
  ? admin.firestore.DocumentReference<IUser>
  : undefined;

export type DocumentSnapshot<T extends Collection> = T extends 'subscriptions'
  ? admin.firestore.DocumentSnapshot<ISubscription>
  : T extends 'daos'
  ? admin.firestore.DocumentSnapshot<ICommon>
  : T extends 'payments'
  ? admin.firestore.DocumentSnapshot<IPayment>
  : T extends 'proposals'
  ? admin.firestore.DocumentSnapshot<IProposal>
  : T extends 'users'
  ? admin.firestore.DocumentSnapshot<IUser>
  : undefined;

export type QuerySnapshot<T extends Collection> = T extends 'subscriptions'
  ? admin.firestore.QuerySnapshot<ISubscription>
  : T extends 'daos'
  ? admin.firestore.QuerySnapshot<ICommon>
  : T extends 'payments'
  ? admin.firestore.QuerySnapshot<IPayment>
  : T extends 'proposals'
  ? admin.firestore.QuerySnapshot<IProposal>
  : T extends 'users'
  ? admin.firestore.QuerySnapshot<IUser>
  : undefined;

export type QueryDocumentSnapshot<T extends Collection> =
  T extends 'subscriptions'
    ? admin.firestore.QueryDocumentSnapshot<ISubscription>
    : T extends 'daos'
    ? admin.firestore.QueryDocumentSnapshot<ICommon>
    : T extends 'payments'
    ? admin.firestore.QueryDocumentSnapshot<IPayment>
    : T extends 'proposals'
    ? admin.firestore.QueryDocumentSnapshot<IProposal>
    : T extends 'users'
    ? admin.firestore.QueryDocumentSnapshot<IUser>
    : undefined;
