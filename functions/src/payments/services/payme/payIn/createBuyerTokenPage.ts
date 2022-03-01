import { redis } from "../../../../util/redis";
import { paymePayInProvider } from "../../../providers/payme/payIn"
import { ICreatePaymentPage } from "../../../../shared/interfaces/payments/payme/ICreatePaymentPage"


export const createBuyerTokenPage = async (body: ICreatePaymentPage, { userId, cardId }) => {

    const { sale_url } = await paymePayInProvider.createPaymentPage(body)

    await redis.setex(cardId, 1800, userId);

    logger.notice(`REDIS: [createBuyerToken] new pending transaction, timeout in 30 minutes`, { userId, cardId });

    return sale_url;
}
