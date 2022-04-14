import { redis } from "../../../../util/redis";
import { paymePayInProvider } from "../../../providers/payme/payIn"
import { ICreatePaymentPage } from "../../../../shared/interfaces/payments/payme/ICreatePaymentPage"
import { ICreatePaymentPageRedisRecord } from '../../../../shared/interfaces/payments/payme/ICreatePaymentPageRedisRecord';

export const createBuyerTokenPage = async (body: ICreatePaymentPage, { userId, cardId }) => {
    const { sale_url } = await paymePayInProvider.createPaymentPage(body)

    const redisRecord : ICreatePaymentPageRedisRecord = { userId }

    await redis.setex('card-' + cardId, 1800, JSON.stringify(redisRecord));

    logger.notice(`REDIS: [createBuyerToken] new pending transaction, timeout in 30 minutes`, { userId, cardId });

    return sale_url;
}
