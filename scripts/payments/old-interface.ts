import {
  IBaseEntity
} from 'interfaces/index'
import {
  IPaymentAmount
} from 'interfaces/payments/IPaymentAmount'
import { IPaymentError } from 'interfaces/payments/IPaymentError';
import { IPaymentSource } from 'interfaces/payments/IPaymentSource';
import { IPaymentFees } from 'interfaces/payments/IPaymentFees';

export type PaymentStatus = 'paid' | 'pending' | 'confirmed' | 'failed' | 'notRelevant'

export type PaymentType = 'one-time' | 'subscription'

export enum PERMISSION {
	founder = 'founder',
	moderator = 'moderator',
}

export interface IPayment extends IBaseEntity {
    /**
     * Whether the payment was one-time payment or result of a subscription
     */
    type: 'one-time' | 'subscription';

    /**
     * The current status of the payment
     */
    status: PaymentStatus;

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
    proposalId: string;

    /*
     *  The ID of the common that is the beneficiary of the payment
     */
    commonId?: string;

    /**
     * The ID of the subscription, for which the payment was created
     * if created for subscription. Undefined otherwise
     */
    subscriptionId?: string;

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
