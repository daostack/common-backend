import { IBaseEntity } from '../IBaseEntity';
import { IPaymentAmount } from './IPaymentAmount';
import { IPaymentFees } from './IPaymentFees';
import { IPaymentSource } from './IPaymentSource';
import { PaymentStatus } from '../../types/PaymentStatus';
import { PaymentType } from '../../types/PaymentType';
import { Nullable } from '../../types/Nullable';

export interface IPayment extends IBaseEntity {
    /**
     * Whether the payment was one-time payment or result of
     * a subscription
     */
    type: PaymentType;
  
    /**
     * The current status of the payment
     */
    status: PaymentStatus;
  
    /**
     * The amount and currency of the payment
     */
    amount: IPaymentAmount;
  
    /**
     * The amount and currency of the payment fees
     */
    fees: IPaymentFees;
  
    /**
     * The source of the payment
     */
    source: IPaymentSource;
  
    /**
     * The ID of the proposal, for which the payment was created
     */
    proposalId: string;
  
    /*
     *  The ID of the common that is the beneficiary of the payment
     */
    commonId?: string;
  
    /**
     * The ID of the subscription, for which the payment was created
     * if created for subscription. Undefined otherwise
     */
    subscriptionId?: Nullable<string>;
  
    /**
     * The ID of the user that was charged. Useful for retrieving all
     * payments of one user
     */
    userId: string;
  
    /**
     * The 3rd party payments provider name
     */
    provider: string;

    /**
     * The ID of the payment on circle side
     */
    providerPaymentId: string;
}
