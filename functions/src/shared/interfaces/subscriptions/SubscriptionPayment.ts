import { PAYMENT_STATUSES } from "../../enums";

export interface SubscriptionPayment {
    /**
     * The id of the payment in the payments collection
     */
    paymentId: string;

    /**
     * The current status of the payment
     */
    paymentStatus: PAYMENT_STATUSES;
}
