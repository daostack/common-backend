import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { db } from '../../settings';
import { IUserEntity } from '../../util/types';
import { getCircleBalance } from './getCircleBalance';
import { getCircleBalanceHistorical } from './getCircleBalanceHistorical';
import { getCommonBalance } from './getCommonBalance';
import { getPayout } from './getPayout';
import { getPayin } from './getPayin';
import { addCircleBalance } from './addCircleBalance';
import { IPayoutEntity } from '../../circlepay/payouts/types';
import { ICircleBalanceBase } from '../types';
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
.withConverter<IPayoutEntity>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IPayoutEntity {
    return snapshot.data() as IPayoutEntity;
    },
    toFirestore(object: IPayoutEntity | Partial<IPayoutEntity>): FirebaseFirestore.DocumentData {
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
.withConverter<IUserEntity>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IUserEntity {
    return snapshot.data() as IUserEntity;
    },
    toFirestore(object: IUserEntity | Partial<IUserEntity>): FirebaseFirestore.DocumentData {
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
