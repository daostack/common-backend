import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { db } from '../../settings';
import { IUser } from '../../shared/interfaces/IUser';
import { getCircleBalance } from './getCircleBalance';
import { getCircleBalanceHistorical } from './getCircleBalanceHistorical';
import { getCommonBalance } from './getCommonBalance';
import { getPayout } from './getPayout';
import { getPayin } from './getPayin';
import { addCircleBalance } from './addCircleBalance';
import { IPayout } from '../../shared/interfaces/IPayout';
import { ICircleBalanceBase } from '../../shared/interfaces/ICircleBalanceBase';
import { ISubscription } from '../../shared/interfaces/ISubscription';
import { ICommon } from '../../shared/interfaces/ICommon';
import { IProposal } from '../../shared/interfaces/IProposal';
import { IPayment } from '../../shared/interfaces/IPayment';

export const SubscriptionsCollection = db.collection(COLLECTIONS.Subscriptions)
  .withConverter<ISubscription>({
      fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ISubscription {
      return snapshot.data() as ISubscription;
      },
      toFirestore(object: ISubscription | Partial<ISubscription>): FirebaseFirestore.DocumentData {
      return object;
      }
  });

export const PayoutsCollection = db.collection(COLLECTIONS.Payouts)
  .withConverter<IPayout>({
      fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IPayout {
      return snapshot.data() as IPayout;
      },
      toFirestore(object: IPayout | Partial<IPayout>): FirebaseFirestore.DocumentData {
      return object;
      }
  });

// this is wrong. Why not use the CommonCollection from the common domain?
export const CommonCollection = db.collection(COLLECTIONS.Commons)
  .withConverter<ICommon>({
      fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ICommon {
      return snapshot.data() as ICommon;
      },
      toFirestore(object: ICommon | Partial<ICommon>): FirebaseFirestore.DocumentData {
      return object;
      }
  });


export const PaymentsCollection = db.collection(COLLECTIONS.Payments)
  .withConverter<IPayment>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IPayment {
      return snapshot.data() as IPayment;
    },

    toFirestore(object: IPayment | Partial<IPayment>): FirebaseFirestore.DocumentData {
      return object;
    }
  });


export const ProposalsCollection = db.collection(COLLECTIONS.Proposals)
  .withConverter<IProposal>({
      fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IProposal {
      return snapshot.data() as IProposal;
      },
      toFirestore(object: IProposal | Partial<IProposal>): FirebaseFirestore.DocumentData {
      return object;
      }
  });

export const UsersCollection = db.collection(COLLECTIONS.Users)
  .withConverter<IUser>({
      fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IUser {
      return snapshot.data() as IUser;
      },
      toFirestore(object: IUser | Partial<IUser>): FirebaseFirestore.DocumentData {
      return object;
      }
  });

export const CircleBalancesCollection = db.collection(COLLECTIONS.CircleBalances)
  .withConverter<ICircleBalanceBase>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ICircleBalanceBase {
      return snapshot.data() as ICircleBalanceBase;
    },

    toFirestore(object: ICircleBalanceBase | Partial<ICircleBalanceBase>): FirebaseFirestore.DocumentData {
      return object;
    }
  });


export const backofficeDb = {
    getCircleBalance,
    getCircleBalanceHistorical,
    getCommonBalance,
    getPayout,
    getPayin,
    addCircleBalance
};
