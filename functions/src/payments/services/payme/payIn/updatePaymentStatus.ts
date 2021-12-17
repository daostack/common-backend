import { IUpdatePaymentStatusReqPayload } from "../../../../shared/interfaces/payments/payme/IUpdatePaymentStatus";
import { redis } from "../../../../util/redis";

export const updatePaymentStatus = async (body: IUpdatePaymentStatusReqPayload) => {

    const { transaction_id } = body;

    redis.getdel(transaction_id, (transaction) => {
        logger.notice(`REDIS: found pending transaction! saving in DB...`, 
        { transaction_id }, 
        { ...transaction });
    })

    return body;
}