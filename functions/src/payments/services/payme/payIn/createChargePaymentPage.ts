import { firestore } from 'firebase-admin';

import { paymePayInProvider } from "../../../providers/payme/payIn"
import {
    ICreateChargePaymentPageRequestPayload
} from '../../../../shared/interfaces/payments/payme/ICreateChargePaymentPage';

import { redis } from "../../../../util/redis";

export const createChargePaymentPage = async (body: ICreateChargePaymentPageRequestPayload, userId: string): Promise<string> => {

    const { sale_url } = await paymePayInProvider.createPaymentPage(body)

    const { transaction_id } = body;

    redis.setex(transaction_id, 1800, JSON.stringify({
        ...body,
        userId,
        createdAt: firestore.Timestamp.now()
    }), () => logger.notice(`REDIS: [createChargePaymentPage] "${transaction_id}" will timeout in 30 minutes`,
        { userId, transaction_id }))

    return sale_url;
}