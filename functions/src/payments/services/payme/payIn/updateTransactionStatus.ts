import { redis } from "../../../../util/redis";
import { IUpdateTransactionStatus } from "../../../../shared/interfaces/payments/payme/IUpdateTransactionStatus";


export const updateTransactionStatus = async (data: IUpdateTransactionStatus) => {

    const { transaction_id } = data;

    const transaction = await redis.get(transaction_id, () =>
        logger.notice(`REDIS: found pending transaction! saving in DB...`,
            { transaction_id }))


    console.log(transaction)
    // save card in db ... (logic for charge can be ommited for now and put as placeholder,
    // logic for create buyer token is important)
}