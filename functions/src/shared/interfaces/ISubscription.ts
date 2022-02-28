import { firestore } from 'firebase-admin';

import { IBaseEntity } from './IBaseEntity';
import { ISubscriptionMetadata } from './ISubscriptionMetadata';
import { ISubscriptionPayment } from './ISubscriptionPayment';
import { SUBSCRIPTION_STATUSES } from '../enums/SUBSCRIPTION_STATUSES';

export interface ISubscription extends IBaseEntity {
    //add commonId!!!
    /**
     * Link to the current funding card
     */
    cardId: string;
  
    /**
     * The Id of the user, from whom the subscription was
     * created
     */
    userId: string;
  
    /**
     * The id of the proposal, from witch the subscription
     * was created
     */
    proposalId?: string;
  
    /**
     * When the next payment is going to be created
     */
    dueDate: firestore.Timestamp;
  
    /**
     * The currents status of the subscription
     */
    status: SUBSCRIPTION_STATUSES;
  
    /**
     * The amount, that we are going to charge monthly
     */
    amount: number;
  
    /**
     * Some metadata related to the subscription (for example data about the common)
     */
    metadata: ISubscriptionMetadata;
  
    /**
     * List of the failed payment only for the current due payment
     */
    paymentFailures?: ISubscriptionPayment[];
  
    /**
     * Whether the membership for the user in the common was revoked
     */
    revoked: boolean;
  
    /**
     * The number of charges made for the subscription
     */
    charges: number;
  
    /**
     * The last time the subscription was successfully charged
     */
    lastChargedAt: firestore.Timestamp;
}
