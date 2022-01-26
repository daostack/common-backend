import {ICommon, IProposal, ISubscription, IUser} from 'interfaces/index';
import {PERMISSION, IPayment} from '../firebase/old-interface';
import {
  CreateCommonRef,
  CreateProposalRef,
  CreateSubscriptionRef,
  CreateUserRef,
  timestampToDateString,
  getDollarsFromCents,
  getName,
  getAllDocReferences,
  Collection,
  CollectionRecord,
  DocumentReference
} from '../firebase';
import {flatten} from 'lodash';
import {CurrencyAmount} from '../CurrencyAmount';

export enum PayinDataErrorType {
  missingCommonId = 'missing-common-id',
  missingCommonFounder = 'missing-common-founder',
  missingProposalId = 'missing-proposal-id',
  missingSubscriptionId = 'missing-subscription-id',
  missingUserId = 'missing-user-id',
  missingUserName = 'missing-user-name'
}
export const PayinDataErrorTypes: PayinDataErrorType[] = [
  PayinDataErrorType.missingCommonId,
  PayinDataErrorType.missingCommonFounder,
  PayinDataErrorType.missingProposalId,
  PayinDataErrorType.missingSubscriptionId,
  PayinDataErrorType.missingUserId,
  PayinDataErrorType.missingUserName
];

export class PayinDataError extends Error {
  static defaultGroupErrorsUpdate = (
    obj: {count: number; ids: string[]},
    error: PayinDataError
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
    errors: PayinDataError[],
    update: (acc: T, error: PayinDataError) => void
  ) =>
    errors.reduce((acc, error) => {
      const obj = acc[error.errorType] || ({} as T);
      update(obj, error);
      if (!obj) {
        acc[error.errorType] = obj;
      }
      return acc;
    }, {} as Record<PayinDataErrorType, T>);
  static createErrorMessage = (
    errorType: PayinDataErrorType,
    instance: PayinData
    // eslint-disable-next-line consistent-return
  ) => {
    switch (errorType) {
      case PayinDataErrorType.missingUserId: {
        return `No user Id in Payment (id: ${instance.payment.id})`;
      }
      case PayinDataErrorType.missingCommonFounder: {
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
      case PayinDataErrorType.missingCommonId: {
        return `Missing Common Id in Payment (id: ${instance.payment.id}) Not Found`;
      }
      case PayinDataErrorType.missingProposalId: {
        return `Missing Proposal Id in Payment (id: ${instance.payment.id})`;
      }
      case PayinDataErrorType.missingSubscriptionId: {
        return `Missing Subscription Id in Payment (id: ${instance.payment.id})`;
      }
      case PayinDataErrorType.missingUserName: {
        return `Missing User name in Payment (id: ${instance.payment.id})`;
      }
    }
  };
  errorType: PayinDataErrorType;
  instance: PayinData;
  constructor(errorType: PayinDataErrorType, instance: PayinData) {
    super(PayinDataError.createErrorMessage(errorType, instance));
    this.errorType = errorType;
    this.instance = instance;
  }
}

type Reducer<I, T, U = T> = (accumulator?: T, member?: I) => U;

export class PayinData {
  /**
   * runs a few orthogonal updates in parallel, flattens the errors they produce.
   * @param payments an array of Payment Data instances
   * @returns an array of error messages;
   */
  static update = async (payments: PayinData[]) =>
    Promise.all([
      updatePaymentsDataWithSubscription(payments),
      updatePaymentsDataWithCommonsAndProposals(payments),
      updatePaymentsDataWithPayerIdentity(payments)
    ]).then((items) => flatten(items));

  /**
   * reduces payments data instance to a unique array of commons
   * @param accumulator mutable array of commons
   * @param member common
   * @returns common array.
   */
  static reduceCommons: Reducer<PayinData, ICommon[]> = (
    accumulator?: ICommon[],
    member?: PayinData
  ) => {
    if (!accumulator) return [];
    const {common} = member;
    if (common && !accumulator[common.id]) {
      accumulator[common.id] = common;
    }
    return accumulator;
  };

  /**
   *
   * @param payments an array of payment data instances
   * @returns unique array of commons.
   */
  static getCommons = (payments: PayinData[]) =>
    Object.values(
      payments.reduce(
        (acc, item) => PayinData.reduceCommons(acc, item),
        PayinData.reduceCommons()
      )
    );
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
      throw new PayinDataError(PayinDataErrorType.missingCommonId, this);
    }
    return ref;
  }
  get joinProposalRef() {
    const ref = CreateProposalRef(this.payment.proposalId);
    if (!ref) {
      throw new PayinDataError(PayinDataErrorType.missingProposalId, this);
    }
    return ref;
  }
  get subscriptionRef() {
    const ref = CreateSubscriptionRef(this.payment.subscriptionId);
    if (!ref) {
      throw new PayinDataError(PayinDataErrorType.missingSubscriptionId, this);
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
        throw new PayinDataError(PayinDataErrorType.missingCommonFounder, this);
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
      throw new PayinDataError(PayinDataErrorType.missingUserId, this);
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
    return new CurrencyAmount(getDollarsFromCents(this.payment.amount));
  }
  get feesUSD() {
    // in cases of failed transactions the fees field is missing:
    return new CurrencyAmount(getDollarsFromCents(this.payment.fees || 0));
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
        return new CurrencyAmount(this.amountUSD.amount + this.feesUSD.amount);
      }
      default:
        return new CurrencyAmount();
    }
  }
  get payIn() {
    switch (this.payment.status) {
      case 'confirmed':
      case 'paid': {
        return this.amountUSD;
      }
      default:
        return new CurrencyAmount();
    }
  }
  get date() {
    return (
      (this.payment.createdAt &&
        timestampToDateString(this.payment.createdAt)) ||
      'missing date'
    );
  }
}

/**
 *
 * @param payments an array of payment data instances
 * @param getDocRef a throwing function that is expected to return a firestore doc ref or throw an error that has a `message` field.
 * @param update a functions that takes an instance of payment data and updates it.
 * @returns an array of errors that are collected when a getDocRef throws
 */
const updatePayinData = async <T extends Collection>(
  payments: PayinData[],
  getDocRef: (payment: PayinData) => DocumentReference<T>,
  update: (
    payment: PayinData,
    items: Record<string, CollectionRecord<T>>
  ) => void
): Promise<PayinDataError[]> => {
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
    }, {} as Record<string, DocumentReference<T>>)
  );

  await getAllDocReferences<T>(docRefs).then((items) => {
    payments.forEach((payment) => {
      update(payment, items);
    });
    return;
  });
  return errors;
};

/**
 * updates an array of PayinData instances with a subscription record
 * @param payments array of instances of PayinData
 * @returns empty promise
 */

const updatePaymentsDataWithSubscription = (payments: PayinData[]) =>
  updatePayinData<'subscriptions'>(
    payments,
    (payment) => payment.subscriptionRef,
    (payment, items) => payment.updateSubscription(items)
  );

/**
 * updates an array of PayinData instances with the join proposal of the payer user record
 * @param payments array of instances of PayinData
 * @returns list of errors
 */
const updatePaymentsDataWithCommonsAndProposals = async (
  payments: PayinData[]
) => {
  /**
   * Get proposals first!
   * This needs to happen before getting the commons.
   * We know some payments are missing commons ids in the database.
   * So if that is the case, we try to get the common id of a payment by looking up their proposal.
   */
  const errors = await updatePayinData<'proposals'>(
    payments,
    (payment) => payment.joinProposalRef,
    (payment, items) => payment.updateJoinProposal(items)
  );
  /**
   * updating the common here so we have a common to get the common's founder which is next:
   */
  errors.push(
    ...(await updatePayinData<'daos'>(
      payments,
      (payment) => payment.commonRef,
      (payment, items) => payment.updateCommon(items)
    ))
  );
  /**
   * updating the common founder here:
   */
  errors.push(
    ...(await updatePayinData<'users'>(
      payments,
      (payment) => payment.commonFounderRef,
      (payment, items) => payment.updateCommonFounder(items)
    ))
  );
  return errors;
};

const updatePaymentsDataWithPayerIdentity = (payments: PayinData[]) =>
  updatePayinData<'users'>(
    payments,
    (payment) => payment.userRef,
    (payment, items) => payment.updateUser(items)
  );
