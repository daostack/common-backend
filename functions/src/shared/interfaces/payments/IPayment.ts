import { IBaseEntity } from '../IBaseEntity';
import { IPaymentAmount } from './IPaymentAmount';
import { IPaymentError } from './IPaymentError';
import { IPaymentSource } from './IPaymentSource';
import { Nullable } from '../../types/Nullable';
import { IPaymentFees } from './IPaymentFees';
import { PAYMENT_STATUSES } from '../../enums/PAYMENT_STATUSES';
import { CONTRIBUTION_SOURCE_TYPE } from '../../enums/CONTRIBUTION_SOURCE_TYPE';


export interface IPayment extends IBaseEntity {
    /**
     * Whether the payment was one-time payment or result of a subscription
     */
    type: 'one-time' | 'subscription';

    /**
     * The current status of the payment
     */
    status: PAYMENT_STATUSES;

    /**
     * The type of action that led to the payment
     */
    contributionSourceType: CONTRIBUTION_SOURCE_TYPE

    /**
     * The type of the payment source
     */
    paymentMethod: 'card';

    /**
     * The amount and currency of the payment
     */
    amount: IPaymentAmount;

    /**
     * the fee charged
     */
    fees: IPaymentFees

    /**
     * The source of the payment
     */
    source: IPaymentSource;

    /**
     * The ID of the proposal, for which the payment was created
     */
    proposalId?: string;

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
     * Error code and description if exists
     */
    error?: IPaymentError
}
