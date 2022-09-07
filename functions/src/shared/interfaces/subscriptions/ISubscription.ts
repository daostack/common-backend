import { firestore } from 'firebase-admin';

import { BaseEntity } from '../BaseEntity';
import { ISubscriptionMetadata } from './ISubscriptionMetadata';
import { ISubscriptionPayment } from './ISubscriptionPayment';
import { SubscriptionStatus } from '../../types/SubscriptionStatus';
import { CONTRIBUTION_SOURCE_TYPE } from '../../enums/CONTRIBUTION_SOURCE_TYPE';
import { Price } from '../../schemas/price';


export interface ISubscription extends BaseEntity {
    /**
     * Link to the current funding card
     */
    cardId: string;

    /**
     * The Id of the user, from whom the subscription was
     * created
     */
    userId: string;

    contributionSourceType: CONTRIBUTION_SOURCE_TYPE

    /**
     * if the subscription was created because of a proposal, id will be set
     */
    proposalId?: string;

    /**
     * When the next payment is going to be created
     */
    dueDate: firestore.Timestamp;

    /**
     * The currents status of the subscription
     */
    status: SubscriptionStatus;

    /**
     * The amount, that we are going to charge monthly
     */
    price: Price;

    /**
     * Some metadata related to the subscription (for example data about the common)
     */
    metadata: ISubscriptionMetadata;

    /**
     * List of the failed payment only for the current due payment
     * resets to empty array if current due payment succeeded
     */
    paymentFailures: ISubscriptionPayment[];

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
    lastChargedAt: firestore.Timestamp | null;

    /**
     * The cancellation date
     */
    canceledAt: firestore.Timestamp | null;
}
