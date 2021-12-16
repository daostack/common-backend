import { firestore } from 'firebase-admin';
import { paymePayInProvider } from "../../../providers/payme/payIn"
import { CreateBuyerTokenPagePayload } from "../../../../shared/interfaces/payments/payme/CreateBuyerTokenPage"

import { redis } from "../../../../util/redis";
import { BillingDetailsDb } from '../../../db/billingDetails';

export const createBuyerTokenPage = async (body: CreateBuyerTokenPagePayload) => {

    // check if billing details exist, throws error if not
    await BillingDetailsDb.get(body.user_id);

    const paymentPage = await paymePayInProvider.createPaymentPage(body)

    redis.setex(body.transaction_id, 1800, JSON.stringify({
        user_id: body.user_id,
        createdAt: firestore.Timestamp.now()
    }), () => console.log(`transaction [createBuyerToken] "${body.transaction_id}" will timeout in 10 minutes`))

     return { link: paymentPage.sale_url };
}