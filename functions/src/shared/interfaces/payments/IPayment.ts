import { IBaseEntity } from '../IBaseEntity';
import { IPaymentAmount } from './IPaymentAmount';
import { IPaymentSource } from './IPaymentSource';
import { PaymentStatus } from './PaymentStatus';
import { PaymentType } from './PaymentType';
import { Nullable } from '../../types/Nullable';
import { IPaymentFees } from '../IPaymentFees';

export interface IPayment extends IBaseEntity {
    /**
     * Whether the payment was one-time payment or result of a subscription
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
     * the fee charged
     */
    fee: IPaymentFees
 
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
     * The ID of card as saved on the provider's side
     */
    cardId: string;
}
