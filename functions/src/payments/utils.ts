import { SALE_STATUS } from "../shared/enums/payme/STATUSES";
import { PAYMENT_STATUSES } from "../shared/enums/PAYMENT_STATUSES";

export const determinePaymentStatus = ({ providerPaymentStatus, details }) => {
    switch (providerPaymentStatus) {
        case SALE_STATUS.COMPLETED:
            logger.info(`[chargeBuyerToken] Payment confirmed!`,
                { details });
            return PAYMENT_STATUSES.CONFIRMED
        default:
            logger.error(`[chargeBuyerToken] Payment failed!`,
                { details });
            return PAYMENT_STATUSES.FAILED
    }
}
