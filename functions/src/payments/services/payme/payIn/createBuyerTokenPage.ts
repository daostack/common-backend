import { firestore } from 'firebase-admin';
import { redis } from "../../../../util/redis";
import { NotFoundError } from '../../../../util/errors';
import { paymePayInProvider } from "../../../providers/payme/payIn"
import { BillingDetailsDb } from '../../../db/billingDetails';

import { ICreateBuyerTokenPagePayload } from "../../../../shared/interfaces/payments/payme/ICreateBuyerTokenPage"

export const createBuyerTokenPage = async (body: ICreateBuyerTokenPagePayload, userId: string) => {

    const billingDetails = await BillingDetailsDb.get(userId);

    if (!billingDetails) throw new NotFoundError('billing details');

    const paymentPage = await paymePayInProvider.createPaymentPage(body)

    redis.setex(body.transaction_id, 1800, JSON.stringify({
        userId,
        createdAt: firestore.Timestamp.now()
    }), () => console.log(`transaction [createBuyerToken] "${body.transaction_id}" will timeout in 10 minutes`))

    return paymentPage.sale_url;
}