import { SALE_STATUS } from "../shared/enums/payme/STATUSES";
import { PAYMENT_STATUSES } from "../shared/enums/PAYMENT_STATUSES";

interface DeterminePaymentStatus {
    providerPaymentStatus: SALE_STATUS,
    details: unknown
}

export const determinePaymentStatus = ({ providerPaymentStatus, details }: DeterminePaymentStatus) => {
    switch (providerPaymentStatus) {
        case SALE_STATUS.COMPLETED:
            logger.info(`Payment confirmed!`,
                { details });
            return PAYMENT_STATUSES.CONFIRMED
        default:
            logger.error(`Payment failed!`,
                { details });
            return PAYMENT_STATUSES.FAILED
    }
}
