import { PAYMENT_STATUSES } from "../../enums/PAYMENT_STATUSES";

export interface ISubscriptionPayment {
    /**
     * The id of the payment in the payments collection
     */
    paymentId: string;

    /**
     * The current status of the payment
     */
    paymentStatus: PAYMENT_STATUSES;
}
