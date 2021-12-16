import { firestore } from 'firebase-admin';

import { paymePayInProvider } from "../../../providers/payme/payIn"
import { 
    ICreateChargePaymentPageRequestPayload
    } from '../../../../shared/interfaces/payments/payme/ICreateChargePaymentPage';

import { redis } from "../../../../util/redis";

export const createChargePaymentPage = async (body: ICreateChargePaymentPageRequestPayload, userId: string): Promise<string> => {

    const paymentPage = await paymePayInProvider.createPaymentPage(body)

    redis.setex(body.transaction_id, 1800, JSON.stringify({
        ...body,
        userId,
        createdAt: firestore.Timestamp.now()
    }), 
    () => console.log(`transaction [createChargePaymentPage] token ${body.capture_buyer} "${body.transaction_id}" will timeout in 10 minutes`))

    return paymentPage.sale_url;
}