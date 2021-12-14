import { UnauthorizedError } from "../../../../util/errors";
import { UpdatePaymentStatusReqPayload } from "../../../../shared/interfaces/payments/payme/UpdatePaymentStatus";
import { redis } from "../../../../util/redis";
import { md5Verification } from "../../../providers/payme/utils";

export const updatePaymentStatus = async (body: UpdatePaymentStatusReqPayload) => {

    const { payme_transaction_id, payme_signature, payme_sale_id, transaction_id } = body;

    if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
        console.log('md5 validation failed')
        throw new UnauthorizedError()
    };

    redis.getdel(transaction_id, () => {
        console.log(`updatePaymentStatus called, found ${transaction_id}!`);
        console.log(body);
    })

    return new Promise((res, rej) => res(body));
}