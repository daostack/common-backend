import { redis } from "../../../../util/redis";
import { IUpdatePaymentStatus } from "../../../../shared/interfaces/payments/payme/IUpdatePaymentStatus";


export const updatePaymentStatus = async (body: IUpdatePaymentStatus) => {

    const { transaction_id } = body;

    redis.getdel(transaction_id, () =>
        logger.notice(`REDIS: found pending transaction! saving in DB...`,
            { transaction_id }, body))

    // save card in db ... (logic for charge can be ommited for now and put as placeholder,
    // logic for create buyer token is important)
}