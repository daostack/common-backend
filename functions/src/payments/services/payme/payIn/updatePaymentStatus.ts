import { UpdatePaymentStatusReqPayload } from "../../../../shared/interfaces/payments/payme/UpdatePaymentStatus";
import { redis } from "../../../../util/redis";

export const updatePaymentStatus = async (body: UpdatePaymentStatusReqPayload) => {

    const { transaction_id } = body;

    redis.getdel(transaction_id, () => {
        console.log(`updatePaymentStatus called, found ${transaction_id}!`);
        console.log(body);
    })

    return new Promise((res, rej) => res(body));
}