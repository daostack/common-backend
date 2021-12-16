import {
  ICommon,
  IPayment,
  IProposal,
  ISubscription,
  IUser
} from '../functions/src/shared/interfaces';

export interface PaymentData {
  payment: IPayment;
  user?: IUser;
  subscription?: ISubscription;
  common?: ICommon;
  proposal?: IProposal;
  commonFounder?: IUser;
}

