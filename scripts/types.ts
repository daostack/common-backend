import {
  ICommon,
  IPayment,
  IProposal,
  ISubscription,
  IUser
} from '../functions/src/shared/interfaces';

export interface PaymentRow {
  payment: IPayment;
  user?: IUser;
  subscription?: ISubscription;
  common?: ICommon;
  proposal?: IProposal;
  commonFounder?: IUser;
}

