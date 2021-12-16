import { md5Verification } from "../../../providers/payme/utils";
import { UnauthorizedError } from "../../../../util/errors";
import { redis } from "../../../../util/redis";
import { IUpdatePaymentStatusReqPayload } from "../../../../shared/interfaces/payments/payme/IUpdatePaymentStatus";

export const updatePaymentStatus = async (body: IUpdatePaymentStatusReqPayload) => {

    const { transaction_id, payme_transaction_id, payme_signature, payme_sale_id } = body;

    if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
        console.log('md5 validation failed')
        throw new UnauthorizedError()
    };

    redis.getdel(transaction_id, () =>
        logger.notice(`REDIS: found pending transaction! saving in DB...`,
            { transaction_id }))

    return body;
}