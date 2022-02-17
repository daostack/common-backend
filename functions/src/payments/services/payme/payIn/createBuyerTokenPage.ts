import { redis } from "../../../../util/redis";
import { paymePayInProvider } from "../../../providers/payme/payIn";
import { ICreateBuyerTokenPagePayload } from "../../../../shared/interfaces/payments/payme/ICreateBuyerTokenPage";

export const createBuyerTokenPage = async (
  body: ICreateBuyerTokenPagePayload,
  { userId, cardId }
) => {
  const { sale_url } = await paymePayInProvider.createBuyerTokenPage(body);

  await redis.setex(cardId, 1800, userId);

  logger.notice(
    `REDIS: [createBuyerToken] new pending transaction, timeout in 30 minutes`,
    { userId, cardId }
  );

  return sale_url;
};
