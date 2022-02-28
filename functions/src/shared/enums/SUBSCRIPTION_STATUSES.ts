/**
 * Active - The subscription is still active and will be charge on due date
 *
 * PaymentFailed - The subscription is still active, but the payment for this due date failed. It will be
 * retried couple of times and if not successful the membership will be revoked
 *
 * CanceledByPaymentFailure - The subscription is not active, because the payment failed multiple times.
 * Membership is revoked
 *
 * CanceledByUser - The subscription is not active, because the user has canceled it. The membership may
 * still be active, but it will be revoked on the next due date
 */
export enum SUBSCRIPTION_STATUSES {
    PENDING = 'Pending',
    ACTIVE = 'Active',
    CANCELED_BY_USER = 'CanceledByUser',
    CANCELED_BY_PAYMENT_FAILURE = 'CanceledByPaymentFailure',
    PAYMENT_FAILED = 'PaymentFailed',
}
