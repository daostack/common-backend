import { firestore } from 'firebase-admin';
import { redis } from "../../../../util/redis";
import { NotFoundError } from '../../../../util/errors';
import { paymePayInProvider } from "../../../providers/payme/payIn"
import { BillingDetailsDb } from '../../../db/billingDetails';

import { ICreateBuyerTokenPagePayload } from "../../../../shared/interfaces/payments/payme/ICreateBuyerTokenPage"

export const createBuyerTokenPage = async (body: ICreateBuyerTokenPagePayload, userId: string) => {

    const billingDetails = await BillingDetailsDb.get(userId);

    if (!billingDetails) throw new NotFoundError('billing details');

    const { sale_url } = await paymePayInProvider.createBuyerTokenPage(body)

    const { transaction_id } = body;

    redis.setex(transaction_id, 1800, JSON.stringify({
        userId,
        createdAt: firestore.Timestamp.now()
    }), () => logger.notice(`REDIS: [createBuyerToken] new pending transaction, timeout in 30 minutes`,
        { userId, transaction_id }))

    return sale_url;
}