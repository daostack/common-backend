import { firestore } from 'firebase-admin';

import { paymePayInProvider } from "../../../providers/payme/payIn"
import { 
    CreateChargePaymentPageRequestPayload, 
    LinkObject 
    } from '../../../../shared/interfaces/payments/payme/CreateChargePaymentPage';

import { redis } from "../../../../util/redis";

export const createChargePaymentPage = async (body: CreateChargePaymentPageRequestPayload): Promise<LinkObject> => {

    const paymentPage = await paymePayInProvider.createPaymentPage(body)

    redis.setex(body.transaction_id, 1800, JSON.stringify({
        ...body,
        createdAt: firestore.Timestamp.now()
    }), 
    () => console.log(`transaction [createChargePaymentPage] token ${body.capture_buyer} "${body.transaction_id}" will timeout in 10 minutes`))

    return new Promise((res, rej) => res({ link: paymentPage.sale_url }))
    // save pending transaction in Redis and return link...
}