import {
  ICommon,
  IProposal,
  ISubscription,
  IUser
} from 'interfaces/index';
import {PERMISSION, IPayment} from './old-interface';

import admin, {
  CreateCommonRef,
  CreateProposalRef,
  CreateSubscriptionRef,
  CreateUserRef,
  MapCollectionSnapshotsToLookup,
  timestampToDateString,
  getAmountUSD, 
  getName
} from '../firebase';
import {flatten} from 'lodash';

export enum PaymentDataErrorType {
  missingCommonId = 'missing-common-id',
  missingCommonFounder = 'missing-common-founder',
  missingProposalId = 'missing-proposal-id',
  missingSubscriptionId = 'missing-subscription-id',
  missingUserId = 'missing-user-id',
  missingUserName = 'missing-user-name'
}
export const PaymentDataErrorTypes: PaymentDataErrorType[] = [
  PaymentDataErrorType.missingCommonId,
  PaymentDataErrorType.missingCommonFounder,
  PaymentDataErrorType.missingProposalId,
  PaymentDataErrorType.missingSubscriptionId,
  PaymentDataErrorType.missingUserId,
  PaymentDataErrorType.missingUserName
];

export class PaymentDataError extends Error {
  static defaultGroupErrorsUpdate = (
    obj: {count: number; ids: string[]},
    error: PaymentDataError
  ) => {
    if ('ids' in obj) {
      obj.ids.push(error.instance.payment.id);
    } else {
      obj.ids = [error.instance.payment.id];
    }
    if ('count' in obj) {
      obj.count += 1;
    } else {
      obj.count = 1;
    }
  };

  static groupErrors = <T extends Record<string, unknown>>(
    errors: PaymentDataError[],
    update: (acc: T, error: PaymentDataError) => void
  ) =>
    errors.reduce((acc, error) => {
      const obj = acc[error.errorType] || ({} as T);
      update(obj, error);
      if (!obj) {
        acc[error.errorType] = obj;
      }
      return acc;
    }, {} as Record<PaymentDataErrorType, T>);
  static createErrorMessage = (
    errorType: PaymentDataErrorType,
    instance: PaymentData
    // eslint-disable-next-line consistent-return
  ) => {
    switch (errorType) {
      case PaymentDataErrorType.missingUserId: {
        return `No user Id in Payment (id: ${instance.payment.id})`;
      }
      case PaymentDataErrorType.missingCommonFounder: {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        const common = instance.common!;
        return `No Founder Id in Payment (id: ${instance.payment.id}) ${{
          commonId: common.id,
          memberCount: common.members.length,
          memberWithPermissionsFields: common.members.reduce(
            (acc, member) => {
              if (member.permission) {
                acc[member.permission]++;
              }
              return acc;
            },
            {
              [PERMISSION.founder]: 0,
              [PERMISSION.moderator]: 0
            } as Record<PERMISSION, number>
          )
        }}`;
      }
      case PaymentDataErrorType.missingCommonId: {
        return `Missing Common Id in Payment (id: ${instance.payment.id}) Not Found`;
      }
      case PaymentDataErrorType.missingProposalId: {
        return `Missing Proposal Id in Payment (id: ${instance.payment.id})`;
      }
      case PaymentDataErrorType.missingSubscriptionId: {
        return `Missing Subscription Id in Payment (id: ${instance.payment.id})`;
      }
      case PaymentDataErrorType.missingUserName: {
        return `Missing User name in Payment (id: ${instance.payment.id})`;
      }
    }
  };
  errorType: PaymentDataErrorType;
  instance: PaymentData;
  constructor(errorType: PaymentDataErrorType, instance: PaymentData) {
    super(PaymentDataError.createErrorMessage(errorType, instance));
    this.errorType = errorType;
    this.instance = instance;
  }
}
export class PaymentData {
  /**
   * runs a few orthogonal updates in parallel, flattens the errors they produce.
   * @param payments an array of Payment Data instances
   * @returns an array of error messages;
   */
  static update = async (payments: PaymentData[]) =>
    Promise.all([
      updatePaymentsDataWithSubscription(payments),
      updatePaymentsDataWithCommonsAndProposals(payments),
      updatePaymentsDataWithPayerIdentity(payments)
    ]).then((items) => flatten(items));

  payment: IPayment;
  user?: IUser;
  subscription?: ISubscription;
  common?: ICommon;
  joinProposal?: IProposal;
  commonFounder?: IUser;
  constructor(payment: IPayment) {
    this.payment = payment;
  }

  get commonRef() {
    const ref = CreateCommonRef(
      this.payment.commonId || this.joinProposal?.commonId
    );
    if (!ref) {
      throw new PaymentDataError(PaymentDataErrorType.missingCommonId, this);
    }
    return ref;
  }
  get joinProposalRef() {
    const ref = CreateProposalRef(this.payment.proposalId);
    if (!ref) {
      throw new PaymentDataError(PaymentDataErrorType.missingProposalId, this);
    }
    return ref;
  }
  get subscriptionRef() {
    const ref = CreateSubscriptionRef(this.payment.subscriptionId);
    if (!ref) {
      throw new PaymentDataError(
        PaymentDataErrorType.missingSubscriptionId,
        this
      );
    }
    return ref;
  }
  get founderId() {
    const uid =
      this.common?.members?.find(
        (member) => member.permission === PERMISSION.founder
      )?.userId || this.common?.members[0].userId;
    if (!uid) {
      const common = this.common;
      if (common) {
        throw new PaymentDataError(
          PaymentDataErrorType.missingCommonFounder,
          this
        );
      }
    }
    return uid;
  }
  get commonFounderRef() {
    const ref = this.founderId && CreateUserRef(this.founderId);
    return ref;
  }
  get userRef() {
    const ref = CreateUserRef(this.payment.userId);
    if (!ref) {
      throw new PaymentDataError(PaymentDataErrorType.missingUserId, this);
    }
    return ref;
  }
  // updates
  updateSubscription = (items: Record<string, ISubscription>) => {
    try {
      const id = this.subscriptionRef?.id;
      if (id && items[id]) {
        this.subscription = items[id];
      }
      // eslint-disable-next-line no-empty
    } catch (error) {}
  };
  updateJoinProposal = (items: Record<string, IProposal>) => {
    try {
      const id = this.payment.proposalId;
      if (id && items[id]) {
        this.joinProposal = items[id];
      }
      // eslint-disable-next-line no-empty
    } catch (error) {}
  };
  updateCommon = (items: Record<string, ICommon>) => {
    try {
      const id = this.commonRef?.id;
      if (id && items[id]) {
        this.common = items[id];
      }
      // eslint-disable-next-line no-empty
    } catch (error) {}
  };
  updateCommonFounder = (items: Record<string, IUser>) => {
    try {
      const id = this.commonFounderRef?.id;
      if (id && items[id]) {
        this.commonFounder = items[id];
      }
      // eslint-disable-next-line no-empty
    } catch (_error) {}
  };
  updateUser = (items: Record<string, IUser>) => {
    try {
      const id = this.userRef?.id;
      if (id && items[id]) {
        this.user = items[id];
      }
      // eslint-disable-next-line no-empty
    } catch (_error) {}
  };
  // report data
  get userData() {
    const user = this.user;
    if (user) {
      return {
        name: getName(user),
        userId: user.uid,
        email: user.email
      };
    }
    return {
      name: 'missing user',
      userId: undefined,
      email: undefined
    };
  }
  get founderData() {
    const founder = this.commonFounder;
    if (founder) {
      return {
        name: getName(founder),
        founderEmail: founder.email
      };
    } else {
      return {
        name: 'missing',
        founderEmail: undefined
      };
    }
  }
  get commonData() {
    const common = this.common;
    if (common) {
      return {
        common: common.name,
        commonId: common.id
      };
    } else {
      return {
        common: 'missing',
        commonId: undefined
      };
    }
  }
  get amountUSD() {
    return getAmountUSD(this.payment.amount);
  }
  get feesUSD() {
    // in cases of failed transactions the fees field is missing:
    return (this.payment.fees && getAmountUSD(this.payment.fees)) || 0;
  }
  get failed() {
    switch (this.payment.status) {
      case 'confirmed':
      case 'paid': {
        return false;
      }
      default:
        return true;
    }
  }
  get transactionTotal() {
    switch (this.payment.status) {
      case 'confirmed':
      case 'paid': {
        return this.amountUSD + this.feesUSD;
      }
      default:
        return 0;
    }
  }
  get payIn() {
    switch (this.payment.status) {
      case 'confirmed':
      case 'paid': {
        return this.amountUSD;
      }
      default:
        return 0;
    }
  }
  get date() {
    return (
      (this.payment.createdAt &&
        timestampToDateString(this.payment.createdAt)) ||
      'missing date'
    );
  }
  get rowData() {
    // who, when, type, common, founder
    const {payment} = this;
    const commonId = this.common?.id || '';
    const type = this.payment.type || '';
    const paymentStatus = payment.status;
    const founderData = this.founderData;
    const userData = this.userData;
    // const subscriptionStatus = this.subscription?.status || '';
    // const joinProposalId = this.payment.proposalId;
    // const commonData = this.commonData;

    return {
      date: this.date,
      paymentId: payment.id,
      type,
      amount: `$${this.amountUSD}`,
      fees: `$${this.feesUSD}`,
      transactionTotal: `$${this.transactionTotal}`,
      payIn: `$${this.payIn}`,
      paymentStatus,
      email: userData.email,
      name: userData.name,
      commonId,
      founder: founderData.name,
      founderEmail: founderData.founderEmail
    };
  }
}

/**
 *
 * @param payments an array of payment data instances
 * @param getDocRef a throwing function that is expected to return a firestore doc ref or throw an error that has a `message` field.
 * @param update a functions that takes an instance of payment data and updates it.
 * @returns an array of errors that are collected when a getDocRef throws
 */
const updatePaymentData = async <T>(
  payments: PaymentData[],
  getDocRef: (payment: PaymentData) => admin.firestore.DocumentReference<T>,
  update: (payment: PaymentData, items: Record<string, T>) => void
): Promise<PaymentDataError[]> => {
  const errors = [];
  const docRefs = Object.values(
    payments.reduce((acc, payment) => {
      try {
        const result = getDocRef(payment);
        if (result && !acc[result.id]) {
          acc[result.id] = result;
        }
      } catch (error) {
        errors.push(error);
      }
      return acc;
    }, {} as Record<string, admin.firestore.DocumentReference<T>>)
  );

  await admin
    .firestore()
    .getAll(...docRefs)
    .then(MapCollectionSnapshotsToLookup<T>())
    .then((items) => {
      payments.forEach((payment) => {
        update(payment, items);
      });
      return;
    });
  return errors;
};

/**
 * updates an array of PaymentData instances with a subscription record
 * @param payments array of instances of PaymentData
 * @returns empty promise
 */

const updatePaymentsDataWithSubscription = (payments: PaymentData[]) =>
  updatePaymentData<ISubscription>(
    payments,
    (payment) => payment.subscriptionRef,
    (payment, items) => payment.updateSubscription(items)
  );

/**
 * updates an array of PaymentData instances with the join proposal of the payer user record
 * @param payments array of instances of PaymentData
 * @returns list of errors
 */
const updatePaymentsDataWithCommonsAndProposals = async (
  payments: PaymentData[]
) => {
  /**
   * Get proposals first!
   * This needs to happen before getting the commons.
   * We know some payments are missing commons ids in the database.
   * So if that is the case, we try to get the common id of a payment by looking up their proposal.
   */
  const errors = await updatePaymentData<IProposal>(
    payments,
    (payment) => payment.joinProposalRef,
    (payment, items) => payment.updateJoinProposal(items)
  );
  /**
   * updating the common here so we have a common to get the common's founder which is next:
   */
  errors.push(
    ...(await updatePaymentData<ICommon>(
      payments,
      (payment) => payment.commonRef,
      (payment, items) => payment.updateCommon(items)
    ))
  );
  /**
   * updating the common founder here:
   */
  errors.push(
    ...(await updatePaymentData<IUser>(
      payments,
      (payment) => payment.commonFounderRef,
      (payment, items) => payment.updateCommonFounder(items)
    ))
  );
  return errors;
};

const updatePaymentsDataWithPayerIdentity = (payments: PaymentData[]) =>
  updatePaymentData<IUser>(
    payments,
    (payment) => payment.userRef,
    (payment, items) => payment.updateUser(items)
  );
